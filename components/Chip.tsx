import { Pressable, StyleSheet, Text } from "react-native";

const NEON = "#D7F76D";

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        selected && { backgroundColor: NEON, borderColor: NEON },
      ]}
    >
      <Text
        style={[styles.txt, selected && { color: "#000", fontWeight: "800" }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333",
    backgroundColor: "#1E1E1E",
    marginRight: 8,
    marginBottom: 8,
  },
  txt: { color: "white", fontWeight: "600" },
});
