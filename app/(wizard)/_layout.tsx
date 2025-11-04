import { Stack } from "expo-router";

export default function WizardLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: "#0E0E0E" },
      }}
    >
      <Stack.Screen name="scene" />
      <Stack.Screen name="narration" />
      <Stack.Screen name="review" />
      <Stack.Screen name="creating" />
    </Stack>
  );
}
