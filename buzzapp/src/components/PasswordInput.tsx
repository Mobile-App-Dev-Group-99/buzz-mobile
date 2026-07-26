import { useState, useRef } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, TextInputProps } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface PasswordInputProps extends Omit<TextInputProps, 'style' | 'placeholderTextColor'> {
  label?: string;
  error?: string;
}

export default function PasswordInput({ label, error, ...props }: PasswordInputProps) {
  const { colors } = useTheme();
  const [visible, setVisible] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const s = styles(colors);

  return (
    <View style={s.group}>
      {label && <Text style={s.label}>{label}</Text>}
      <View style={[s.wrap, error ? s.wrapError : null]}>
        <TextInput
          ref={inputRef}
          style={s.input}
          placeholderTextColor={colors.textSecondary + '88'}
          secureTextEntry={!visible}
          {...props}
        />
        <TouchableOpacity
          onPress={() => {
            setVisible(!visible);
            setTimeout(() => inputRef.current?.setNativeProps({ selection: { start: (props.value || '').length, end: (props.value || '').length } }), 50);
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={s.toggle}>{visible ? 'Hide' : 'Show'}</Text>
        </TouchableOpacity>
      </View>
      {error && <Text style={s.errorText}>{error}</Text>}
    </View>
  );
}

function styles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    group: { marginBottom: 16 },
    label: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
    wrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: colors.inputBg, gap: 8 },
    wrapError: { borderColor: colors.red },
    input: { flex: 1, fontSize: 14, color: colors.textPrimary },
    toggle: { fontSize: 13, fontWeight: '600', color: colors.green },
    errorText: { fontSize: 11, color: colors.red, marginTop: 4, fontWeight: '500' },
  });
}
