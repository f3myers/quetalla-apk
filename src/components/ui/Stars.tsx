import { Star } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { colors } from "@/theme";

export default function Stars({
  valor,
  size = 12,
}: {
  valor: number;
  size?: number;
}) {
  return (
    <View style={styles.fila}>
      {[1, 2, 3, 4, 5].map((estrella) => {
        const llena = valor >= estrella - 0.25;

        return (
          <Star
            key={estrella}
            size={size}
            color={llena ? colors.warning : colors.border}
            fill={llena ? colors.warning : "transparent"}
            strokeWidth={1.8}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: "row", gap: 1.5 },
});
