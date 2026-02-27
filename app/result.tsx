import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

let sessionHighScore = 0;

export default function ResultScreen() {
  const { score } = useLocalSearchParams<{ score?: string | string[] }>();
  const router = useRouter();
  const scoreNum = Array.isArray(score) ? Number(score[0]) : Number(score ?? 0);
  const [highScore, setHighScore] = useState(Math.max(sessionHighScore, scoreNum));

  useEffect(() => {
    if (scoreNum > sessionHighScore) {
      sessionHighScore = scoreNum;
      setHighScore(scoreNum);
    }
  }, [scoreNum]);

  const totalQuestions = 13;
  const percentage = Math.round((scoreNum / totalQuestions) * 100);

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.content}>
        <Text style={styles.emoji}>🎉🏅</Text>
        <Text style={styles.title}>Quiz Completed "Lezzgoo!!</Text>
        <Text style={styles.subtitle}>Great job finishing the quiz!</Text>

        <View style={styles.cards}>
          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>Your Score</Text>
            <Text style={styles.scoreValue}>{scoreNum}</Text>
            <Text style={styles.scoreSubtext}>out of {totalQuestions}</Text>
            <View style={styles.percentageBadge}>
              <Text style={styles.percentageText}>{percentage}%</Text>
            </View>
          </View>

          <View style={[styles.scoreCard, styles.highScoreCard]}>
            <Text style={styles.scoreLabel}>Highest Score</Text>
            <Text style={styles.scoreValue}>{highScore}</Text>
            <Text style={styles.scoreSubtext}>this session</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.replace("/")}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  emoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#64748b",
    marginBottom: 32,
  },
  cards: {
    width: "100%",
    gap: 16,
    marginBottom: 40,
  },
  scoreCard: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  highScoreCard: {
    backgroundColor: "#e0e7ff",
    borderColor: "#c7d2fe",
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748b",
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 40,
    fontWeight: "700",
    color: "#0f172a",
  },
  scoreSubtext: {
    fontSize: 14,
    color: "#94a3b8",
    marginTop: 4,
  },
  percentageBadge: {
    marginTop: 12,
    backgroundColor: "#4f46e5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  percentageText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  primaryButton: {
    backgroundColor: "#4f46e5",
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
    minWidth: 200,
    alignItems: "center",
  },
  primaryButtonText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#fff",
  },
});
