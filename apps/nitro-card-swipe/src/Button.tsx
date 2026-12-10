import { useMemo } from 'react'
import { TapGestureRecognizer, Text, View } from 'nitro-ui-renderer'

// NitroUI has no Pressable: a view with a tap recognizer.
export function Button({ label, onTap }: { label: string; onTap: () => void }) {
  const latest = useMemo(() => ({ onTap }), [])
  latest.onTap = onTap
  const recognizers = useMemo(() => {
    const tap = new TapGestureRecognizer()
    tap.onTap = () => latest.onTap()
    return [tap]
  }, [latest])
  return (
    <View gestureRecognizers={recognizers} layout={{ paddingVertical: 6, paddingHorizontal: 9, margin: 3 }} style={{ background: 0xdee2e6ff, cornerRadius: 10 }}>
      <Text fontSize={13}>{label}</Text>
    </View>
  )
}
