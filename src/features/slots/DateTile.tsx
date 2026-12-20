import { StyleSheet, View } from "react-native";
import { AppText } from "../../components";
import { colors, radius, type ColorName } from "../../theme";

/** Calendar-style tile: short weekday over the day number, tinted by tone. */
export function DateTile({
  date,
  tone = "tintPurple",
  fg = "primary",
}: {
  date: string;
  tone?: ColorName;
  fg?: ColorName;
}) {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(y!, m! - 1, d!);
  return (
    <View style={[styles.tile, { backgroundColor: colors[tone] }]}>
      <AppText variant="caption" color={fg}>
        {dt.toLocaleDateString("en-PK", { weekday: "short" })}
      </AppText>
      <AppText variant="heading" color={fg}>
        {d}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: 52,
    height: 56,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
});
