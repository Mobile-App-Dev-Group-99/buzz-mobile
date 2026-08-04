package com.buzzapp.fingerprint

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.hardware.usb.UsbDevice
import android.hardware.usb.UsbDeviceConnection
import android.hardware.usb.UsbInterface
import android.hardware.usb.UsbManager
import android.os.Build
import android.util.Log
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

class FingerprintModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        private const val TAG = "FingerprintModule"
        private const val ACTION_USB_PERMISSION = "com.buzzapp.fingerprint.USB_PERMISSION"
        private const val READ_TIMEOUT = 3000
        private const val WRITE_TIMEOUT = 3000

        // Known vendor IDs for fingerprint scanners
        private val FINGERPRINT_VENDOR_IDS = setOf(
            6997,   // ZKTeco
            1027,   // R307/R307S
            9025,   // SFZ-10/ZFM-20
        )

        // USB-Serial adapter vendor IDs
        private val SERIAL_ADAPTER_VENDOR_IDS = setOf(
            6790,   // CH340
            1659,   // CP2102
            1027,   // FTDI
        )
    }

    private val usbManager: UsbManager =
        reactContext.getSystemService(Context.USB_SERVICE) as UsbManager
    private val executor = Executors.newSingleThreadExecutor()
    private val isScanning = AtomicBoolean(false)
    private var connection: UsbDeviceConnection? = null
    private var deviceInterface: UsbInterface? = null
    private var inEndpoint: android.hardware.usb.UsbEndpoint? = null
    private var outEndpoint: android.hardware.usb.UsbEndpoint? = null
    private var currentDevice: UsbDevice? = null
    private var isSerialAdapter = false

    private val usbReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            when (intent.action) {
                ACTION_USB_PERMISSION -> {
                    val device = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                        intent.getParcelableExtra(UsbManager.EXTRA_DEVICE, UsbDevice::class.java)
                    } else {
                        @Suppress("DEPRECATION")
                        intent.getParcelableExtra(UsbManager.EXTRA_DEVICE)
                    }
                    val granted = intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)
                    if (granted && device != null) {
                        connectToDevice(device)
                    } else {
                        sendError("USB permission denied")
                    }
                }
                UsbManager.ACTION_USB_DEVICE_DETACHED -> {
                    val device = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                        intent.getParcelableExtra(UsbManager.EXTRA_DEVICE, UsbDevice::class.java)
                    } else {
                        @Suppress("DEPRECATION")
                        intent.getParcelableExtra(UsbManager.EXTRA_DEVICE)
                    }
                    if (device?.vendorId == currentDevice?.vendorId &&
                        device?.productId == currentDevice?.productId) {
                        disconnectDevice()
                    }
                }
            }
        }
    }

    override fun getName(): String = "FingerprintModule"

    @ReactMethod
    fun initialize(promise: Promise) {
        try {
            val filter = IntentFilter().apply {
                addAction(ACTION_USB_PERMISSION)
                addAction(UsbManager.ACTION_USB_DEVICE_DETACHED)
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                reactApplicationContext.registerReceiver(usbReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
            } else {
                reactApplicationContext.registerReceiver(usbReceiver, filter)
            }
            val devices = usbManager.deviceList
            Log.d(TAG, "Found ${devices.size} USB devices")
            devices.values.forEach { d ->
                Log.d(TAG, "USB: ${d.deviceName} vendor=${d.vendorId} product=${d.productId}")
            }
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("INIT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun startScanning(promise: Promise) {
        if (isScanning.getAndSet(true)) {
            promise.resolve(true)
            return
        }

        executor.submit {
            try {
                val device = findFingerprintDevice()
                if (device == null) {
                    sendError("No fingerprint scanner found. Connect a USB fingerprint scanner and try again.")
                    isScanning.set(false)
                    promise.resolve(false)
                    return@submit
                }

                if (!usbManager.hasPermission(device)) {
                    val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                        PendingIntent.FLAG_MUTABLE
                    } else {
                        0
                    }
                    val permissionIntent = PendingIntent.getBroadcast(
                        reactApplicationContext, 0,
                        Intent(ACTION_USB_PERMISSION), flags
                    )
                    usbManager.requestPermission(device, permissionIntent)
                    promise.resolve(true)
                } else {
                    connectToDevice(device)
                    promise.resolve(true)
                }
            } catch (e: Exception) {
                isScanning.set(false)
                sendError("Failed to start scanner: ${e.message}")
                promise.reject("SCAN_ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun stopScanning(promise: Promise) {
        isScanning.set(false)
        disconnectDevice()
        promise.resolve(null)
    }

    @ReactMethod
    fun capture(promise: Promise) {
        if (!isScanning.get() || connection == null) {
            promise.reject("NOT_SCANNING", "Scanner not connected")
            return
        }

        executor.submit {
            try {
                if (isSerialAdapter) {
                    captureViaSerial(promise)
                } else {
                    captureViaDirectUSB(promise)
                }
            } catch (e: Exception) {
                promise.reject("CAPTURE_ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun identify(promise: Promise) {
        if (!isScanning.get() || connection == null) {
            promise.reject("NOT_SCANNING", "Scanner not connected")
            return
        }

        executor.submit {
            try {
                if (isSerialAdapter) {
                    identifyViaSerial(promise)
                } else {
                    identifyViaDirectUSB(promise)
                }
            } catch (e: Exception) {
                promise.reject("IDENTIFY_ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun enroll(studentId: Int, slotId: Int, promise: Promise) {
        if (!isScanning.get() || connection == null) {
            promise.reject("NOT_SCANNING", "Scanner not connected")
            return
        }

        executor.submit {
            try {
                if (isSerialAdapter) {
                    enrollViaSerial(studentId, slotId, promise)
                } else {
                    enrollViaDirectUSB(studentId, slotId, promise)
                }
            } catch (e: Exception) {
                promise.reject("ENROLL_ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun deleteTemplate(slotId: Int, promise: Promise) {
        if (!isScanning.get() || connection == null) {
            promise.reject("NOT_SCANNING", "Scanner not connected")
            return
        }

        executor.submit {
            try {
                val cmd = byteArrayOf(0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
                    0xFF.toByte(), 0x18.toByte(), 0x06.toByte(), 0x0C.toByte(), 0x00.toByte(), (slotId shr 8).toByte(), slotId.toByte())
                sendCommand(cmd)
                val response = readResponse()
                if (response != null && response.size >= 10 && response[8] == 0x00.toByte()) {
                    promise.resolve(true)
                } else {
                    promise.resolve(false)
                }
            } catch (e: Exception) {
                promise.reject("DELETE_ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun getTemplateCount(promise: Promise) {
        if (!isScanning.get() || connection == null) {
            promise.reject("NOT_SCANNING", "Scanner not connected")
            return
        }

        executor.submit {
            try {
                val cmd = byteArrayOf(0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
                    0xFF.toByte(), 0x17.toByte(), 0x04.toByte(), 0x1D.toByte(), 0x00.toByte())
                sendCommand(cmd)
                val response = readResponse()
                if (response != null && response.size >= 12 && response[8] == 0x00.toByte()) {
                    val count = ((response[9].toInt() and 0xFF) shl 8) or (response[10].toInt() and 0xFF)
                    promise.resolve(count)
                } else {
                    promise.resolve(0)
                }
            } catch (e: Exception) {
                promise.reject("COUNT_ERROR", e.message, e)
            }
        }
    }

    private fun findFingerprintDevice(): UsbDevice? {
        return usbManager.deviceList.values.firstOrNull { device ->
            FINGERPRINT_VENDOR_IDS.contains(device.vendorId) ||
            SERIAL_ADAPTER_VENDOR_IDS.contains(device.vendorId)
        }
    }

    private fun connectToDevice(device: UsbDevice) {
        try {
            disconnectDevice()

            val isSerial = SERIAL_ADAPTER_VENDOR_IDS.contains(device.vendorId)
            isSerialAdapter = isSerial

            connection = usbManager.openDevice(device)
            if (connection == null) {
                sendError("Cannot open USB device - check permissions")
                return
            }

            val iface = device.getInterface(0)
            deviceInterface = iface

            for (i in 0 until iface.endpointCount) {
                val ep = iface.getEndpoint(i)
                if (ep.type == 2) { // USB_ENDPOINT_XFER_BULK
                    if (ep.direction == 0) { // USB_DIR_OUT
                        outEndpoint = ep
                    } else {
                        inEndpoint = ep
                    }
                }
            }

            if (outEndpoint == null || inEndpoint == null) {
                // Try bulk transfer endpoints for serial adapters
                for (i in 0 until iface.endpointCount) {
                    val ep = iface.getEndpoint(i)
                    if (ep.type == 2) {
                        if (ep.direction == 0) outEndpoint = ep
                        else inEndpoint = ep
                    }
                }
            }

            connection?.claimInterface(iface, true)

            currentDevice = device
            sendDeviceConnected(device)

            Log.d(TAG, "Connected to ${device.deviceName} (serial=$isSerial)")

            if (isSerial) {
                configureSerialAdapter(device)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Connection failed", e)
            sendError("Connection failed: ${e.message}")
            disconnectDevice()
        }
    }

    private fun configureSerialAdapter(device: UsbDevice) {
        try {
            when (device.vendorId) {
                6790 -> { // CH340
                    connection?.controlTransfer(0x40, 0x9A, 0x0715, 0, null, 0, WRITE_TIMEOUT)
                    connection?.controlTransfer(0x40, 0x9A, 0x0707, 0x1312, null, 0, WRITE_TIMEOUT)
                    connection?.controlTransfer(0x40, 0x9A, 0x0706, 0x0007, null, 0, WRITE_TIMEOUT)
                    connection?.controlTransfer(0x40, 0x9A, 0x0706, 0x000F, null, 0, WRITE_TIMEOUT)
                    connection?.controlTransfer(0x40, 0x9A, 0x0707, 0x2723, null, 0, WRITE_TIMEOUT)
                }
                1659 -> { // CP2102 - 9600 baud
                    connection?.controlTransfer(0x21, 0x00, 0, 0, null, 0, WRITE_TIMEOUT)
                    connection?.controlTransfer(0x40, 0x1E, 0x3840, 0, null, 0, WRITE_TIMEOUT) // 9600 baud
                    connection?.controlTransfer(0x40, 0x03, 0x0000, 0, null, 0, WRITE_TIMEOUT) // no parity
                    connection?.controlTransfer(0x40, 0x02, 0x0000, 0, null, 0, WRITE_TIMEOUT)
                }
                1027 -> { // FTDI - 9600 baud
                    connection?.controlTransfer(0x40, 0x00, 0x0001, 0, null, 0, WRITE_TIMEOUT) // reset
                    connection?.controlTransfer(0x40, 0x02, 0x0000, 0, null, 0, WRITE_TIMEOUT) // flow control off
                    connection?.controlTransfer(0x40, 0x03, 0x4138, 0, null, 0, WRITE_TIMEOUT) // 9600 baud
                    connection?.controlTransfer(0x40, 0x04, 0x0008, 0, null, 0, WRITE_TIMEOUT) // 8N1
                }
            }
            Log.d(TAG, "Serial adapter configured for vendor ${device.vendorId}")
        } catch (e: Exception) {
            Log.e(TAG, "Serial config failed", e)
        }
    }

    private fun disconnectDevice() {
        try {
            deviceInterface?.let { connection?.releaseInterface(it) }
            connection?.close()
        } catch (e: Exception) {
            Log.e(TAG, "Disconnect error", e)
        }
        connection = null
        deviceInterface = null
        inEndpoint = null
        outEndpoint = null
        currentDevice = null
        isSerialAdapter = false
        sendDeviceDisconnected()
    }

    private fun sendCommand(data: ByteArray) {
        val conn = connection ?: throw Exception("Not connected")
        val ep = outEndpoint ?: throw Exception("No output endpoint")

        if (isSerialAdapter) {
            // For serial adapters, send directly
            conn.bulkTransfer(ep, data, data.size, WRITE_TIMEOUT)
        } else {
            // For direct USB, send the full packet
            conn.bulkTransfer(ep, data, data.size, WRITE_TIMEOUT)
        }

        Thread.sleep(50)
    }

    private fun readResponse(): ByteArray? {
        val conn = connection ?: return null
        val ep = inEndpoint ?: return null

        val buffer = ByteArray(256)
        val count = conn.bulkTransfer(ep, buffer, buffer.size, READ_TIMEOUT)

        return if (count > 0) buffer.copyOf(count) else null
    }

    private fun sendSerialCommand(cmd: ByteArray): ByteArray? {
        sendCommand(cmd)
        Thread.sleep(200)
        return readResponse()
    }

    private fun captureViaSerial(promise: Promise) {
        // Image capture command (0x50)
        val cmd = byteArrayOf(
            0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
            0x50.toByte(), 0x04.toByte(), 0x00.toByte(), 0x04.toByte(), 0x00.toByte(), 0x00.toByte()
        )
        val response = sendSerialCommand(cmd)

        if (response != null && response.size >= 10 && response[8] == 0x00.toByte()) {
            // Image captured, now extract features (0x31)
            val extractCmd = byteArrayOf(
                0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
                0x31.toByte(), 0x04.toByte(), 0x00.toByte(), 0x03.toByte(), 0x00.toByte(), 0x00.toByte()
            )
            val extractResp = sendSerialCommand(extractCmd)
            if (extractResp != null && extractResp.size >= 10 && extractResp[8] == 0x00.toByte()) {
                emitEvent("onFingerprintCaptured", Arguments.createMap().apply {
                    putInt("templateId", 0)
                })
                promise.resolve(0)
            } else {
                promise.reject("CAPTURE_FAILED", "Failed to extract fingerprint features")
            }
        } else {
            promise.reject("CAPTURE_FAILED", "No fingerprint detected on scanner")
        }
    }

    private fun identifyViaSerial(promise: Promise) {
        // First capture
        val captureCmd = byteArrayOf(
            0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
            0x50.toByte(), 0x04.toByte(), 0x00.toByte(), 0x04.toByte(), 0x00.toByte(), 0x00.toByte()
        )
        val captureResp = sendSerialCommand(captureCmd)
        if (captureResp == null || captureResp.size < 10 || captureResp[8] != 0x00.toByte()) {
            promise.reject("IDENTIFY_FAILED", "No fingerprint detected")
            return
        }

        // Extract features
        val extractCmd = byteArrayOf(
            0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
            0x31.toByte(), 0x04.toByte(), 0x00.toByte(), 0x03.toByte(), 0x00.toByte(), 0x00.toByte()
        )
        val extractResp = sendSerialCommand(extractCmd)
        if (extractResp == null || extractResp.size < 10 || extractResp[8] != 0x00.toByte()) {
            promise.reject("IDENTIFY_FAILED", "Failed to extract fingerprint features")
            return
        }

        // Search template (0x34)
        val searchCmd = byteArrayOf(
            0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
            0x34.toByte(), 0x08.toByte(), 0x00.toByte(), 0x00.toByte(), 0x00.toByte(), 0x00.toByte(), 0x00.toByte(), 0x00.toByte(), 0x00.toByte(), 0x00.toByte()
        )
        val searchResp = sendSerialCommand(searchCmd)
        if (searchResp != null && searchResp.size >= 12 && searchResp[8] == 0x00.toByte()) {
            val matchedId = ((searchResp[9].toInt() and 0xFF) shl 8) or (searchResp[10].toInt() and 0xFF)
            promise.resolve(matchedId)
        } else {
            promise.resolve(-1) // No match found
        }
    }

    private fun enrollViaSerial(studentId: Int, slotId: Int, promise: Promise) {
        // Capture first impression
        val capture1 = sendSerialCommand(byteArrayOf(
            0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
            0x50.toByte(), 0x04.toByte(), 0x00.toByte(), 0x04.toByte(), 0x00.toByte(), 0x00.toByte()
        ))
        if (capture1 == null || capture1[8] != 0x00.toByte()) {
            promise.reject("ENROLL_FAILED", "Place finger for first impression")
            return
        }

        // Extract to char buffer 1
        val extract1 = sendSerialCommand(byteArrayOf(
            0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
            0x31.toByte(), 0x04.toByte(), 0x00.toByte(), 0x01.toByte(), 0x00.toByte(), 0x00.toByte()
        ))
        if (extract1 == null || extract1[8] != 0x00.toByte()) {
            promise.reject("ENROLL_FAILED", "Failed to capture first impression")
            return
        }

        emitEvent("onFingerprintCaptured", Arguments.createMap().apply {
            putString("message", "Place finger again")
        })

        Thread.sleep(1500)

        // Capture second impression
        val capture2 = sendSerialCommand(byteArrayOf(
            0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
            0x50.toByte(), 0x04.toByte(), 0x00.toByte(), 0x04.toByte(), 0x00.toByte(), 0x00.toByte()
        ))
        if (capture2 == null || capture2[8] != 0x00.toByte()) {
            promise.reject("ENROLL_FAILED", "Place finger for second impression")
            return
        }

        // Extract to char buffer 2
        val extract2 = sendSerialCommand(byteArrayOf(
            0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
            0x31.toByte(), 0x04.toByte(), 0x00.toByte(), 0x02.toByte(), 0x00.toByte(), 0x00.toByte()
        ))
        if (extract2 == null || extract2[8] != 0x00.toByte()) {
            promise.reject("ENROLL_FAILED", "Failed to capture second impression")
            return
        }

        // Merge templates
        val merge = sendSerialCommand(byteArrayOf(
            0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
            0x33.toByte(), 0x04.toByte(), 0x00.toByte(), 0x03.toByte(), 0x00.toByte(), 0x00.toByte()
        ))
        if (merge == null || merge[8] != 0x00.toByte()) {
            promise.reject("ENROLL_FAILED", "Fingerprints don't match - try again")
            return
        }

        // Store template
        val actualSlot = if (slotId >= 0) slotId else studentId
        val store = sendSerialCommand(byteArrayOf(
            0xEF.toByte(), 0x01.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(), 0xFF.toByte(),
            0x35.toByte(), 0x08.toByte(), 0x00.toByte(), 0x01.toByte(),
            (actualSlot shr 8).toByte(), actualSlot.toByte(),
            (actualSlot shr 8).toByte(), actualSlot.toByte()
        ))
        if (store != null && store[8] == 0x00.toByte()) {
            promise.resolve(actualSlot)
        } else {
            promise.reject("ENROLL_FAILED", "Failed to store fingerprint template")
        }
    }

    private fun captureViaDirectUSB(promise: Promise) {
        // For direct USB scanners (R307 etc.) - same protocol as serial
        captureViaSerial(promise)
    }

    private fun identifyViaDirectUSB(promise: Promise) {
        identifyViaSerial(promise)
    }

    private fun enrollViaDirectUSB(studentId: Int, slotId: Int, promise: Promise) {
        enrollViaSerial(studentId, slotId, promise)
    }

    private fun sendDeviceConnected(device: UsbDevice) {
        emitEvent("onDeviceConnected", Arguments.createMap().apply {
            putInt("vendorId", device.vendorId)
            putInt("productId", device.productId)
            putString("deviceName", device.deviceName ?: "Unknown")
            putString("manufacturer", device.manufacturerName ?: "Unknown")
        })
    }

    private fun sendDeviceDisconnected() {
        emitEvent("onDeviceDisconnected", Arguments.createMap())
    }

    private fun sendError(message: String) {
        Log.e(TAG, message)
        emitEvent("onError", Arguments.createMap().apply {
            putString("message", message)
        })
    }

    private fun emitEvent(name: String, params: WritableMap) {
        try {
            reactApplicationContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit(name, params)
        } catch (e: Exception) {
            Log.e(TAG, "Event emit failed", e)
        }
    }

    override fun onCatalystInstanceDestroy() {
        isScanning.set(false)
        try {
            reactApplicationContext.unregisterReceiver(usbReceiver)
        } catch (e: Exception) {}
        disconnectDevice()
        executor.shutdown()
        super.onCatalystInstanceDestroy()
    }
}
