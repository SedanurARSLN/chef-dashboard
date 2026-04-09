import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const MEALS = [
  "Kuru Fasulye",
  "Pilav",
  "Mercimek Çorbası",
  "Ezogelin Çorbası",
  "Tavuk Sote",
  "Et Sote",
  "İzmir Köfte",
  "Karnıyarık",
  "Mantı",
  "Lahmacun",
  "Pide",
  "Adana Kebap",
  "Urfa Kebap",
  "Sebzeli Türlü",
  "Patates Yemeği",
  "Nohut",
  "Barbunya",
  "Makarna",
  "Fırın Tavuk",
  "Fırın Makarna",
  "Kıymalı Ispanak",
  "Kuru Köfte",
  "Tavuk Çorbası",
  "Yayla Çorbası",
  "Bulgur Pilavı",
  "Zeytinyağlı Fasulye",
  "Zeytinyağlı Enginar",
];

export default function HomeScreen() {
  const [selectedMeal, setSelectedMeal] = useState<string>(MEALS[0]);
  const [prepared, setPrepared] = useState<string>("");
  const [remaining, setRemaining] = useState<string>("");

  const [mealModalOpen, setMealModalOpen] = useState(false);
  const [mealSearch, setMealSearch] = useState("");

  const weeklyBars = useMemo(() => [30, 42, 70, 55, 38], []);

  const filteredMeals = useMemo(() => {
    const q = mealSearch.trim().toLowerCase();
    if (!q) return MEALS;
    return MEALS.filter((m) => m.toLowerCase().includes(q));
  }, [mealSearch]);

  const onSave = () => {
    const p = Number(prepared);
    const r = Number(remaining);

    if (!prepared || !remaining) return alert("Alanları doldur.");
    if (Number.isNaN(p) || Number.isNaN(r)) return alert("Sayı gir.");
    if (r > p) return alert("Kalan, hazırlanandan büyük olamaz 😅");

    alert(`Kaydedildi ✅\n${selectedMeal}\nHazırlanan: ${p}\nKalan: ${r}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.header}>Hoş Geldiniz, Şef 👩🏻‍🍳</Text>

        <View style={styles.cardRed}>
          <Text style={styles.cardTitle}>KRİTİK STOK</Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-end",
              gap: 8,
              marginTop: 6,
            }}
          >
            <Text style={styles.bigNumber}>12</Text>
            <Text style={styles.bigUnit}>Ürün</Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginTop: 8,
            }}
          >
            <Ionicons name="trending-down" size={14} color="#b91c1c" />
            <Text style={styles.smallText}>-3% geçen hafta</Text>
          </View>
        </View>

        <View style={styles.cardGreen}>
          <Ionicons name="sparkles" size={20} color="white" />
          <Text style={styles.aiText}>
            Yarın talep <Text style={{ fontWeight: "900" }}>%20 artabilir</Text>
            . Stok kontrol edin.
          </Text>
        </View>

        <Text style={styles.section}>Günlük Porsiyon</Text>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.panel}>
            <Text style={styles.label}>Yemek Seçimi</Text>

            {/* ✅ iPhone için Picker yerine custom dropdown */}
            <TouchableOpacity
              style={styles.dropdown}
              activeOpacity={0.85}
              onPress={() => setMealModalOpen(true)}
            >
              <Ionicons name="restaurant-outline" size={18} color="#0f172a" />
              <Text style={styles.dropdownText} numberOfLines={1}>
                {selectedMeal}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#64748b" />
            </TouchableOpacity>

            <Text style={styles.label}>Gün başı hazırlanan</Text>
            <TextInput
              placeholder="Örn: 80"
              keyboardType="number-pad"
              style={styles.input}
              value={prepared}
              onChangeText={setPrepared}
              placeholderTextColor="#94a3b8"
            />

            <Text style={styles.label}>Gün sonu kalan</Text>
            <TextInput
              placeholder="Örn: 10"
              keyboardType="number-pad"
              style={styles.input}
              value={remaining}
              onChangeText={setRemaining}
              placeholderTextColor="#94a3b8"
            />

            <TouchableOpacity
              style={styles.button}
              onPress={onSave}
              activeOpacity={0.85}
            >
              <Ionicons name="save-outline" size={18} color="white" />
              <Text style={styles.buttonText}>Kaydet</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>

        <Text style={styles.section}>Haftalık Trend</Text>
        <View style={styles.chart}>
          {weeklyBars.map((v, i) => (
            <View key={i} style={[styles.bar, { height: Math.max(14, v) }]} />
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ✅ Yemek Seç Modal */}
      <Modal visible={mealModalOpen} animationType="slide" transparent>
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setMealModalOpen(false)}
        />

        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Yemek Seç</Text>
            <TouchableOpacity
              onPress={() => setMealModalOpen(false)}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={22} color="#0f172a" />
            </TouchableOpacity>
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color="#64748b" />
            <TextInput
              placeholder="Yemek ara… (örn: çorba)"
              placeholderTextColor="#94a3b8"
              value={mealSearch}
              onChangeText={setMealSearch}
              style={styles.searchInput}
              autoCorrect={false}
            />
          </View>

          <FlatList
            data={filteredMeals}
            keyExtractor={(item) => item}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const active = item === selectedMeal;
              return (
                <TouchableOpacity
                  style={[styles.mealRow, active && styles.mealRowActive]}
                  onPress={() => {
                    setSelectedMeal(item);
                    setMealModalOpen(false);
                    setMealSearch("");
                  }}
                >
                  <Text
                    style={[styles.mealText, active && styles.mealTextActive]}
                  >
                    {item}
                  </Text>
                  {active && (
                    <Ionicons name="checkmark" size={20} color="#16a34a" />
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#ffffff" },
  content: { padding: 20 },

  header: {
    fontSize: 26,
    fontWeight: "900",
    marginBottom: 14,
    color: "#0f172a",
  },

  cardRed: {
    backgroundColor: "#ffe4e6",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#fecdd3",
  },
  cardTitle: { fontWeight: "900", color: "#b91c1c", letterSpacing: 0.5 },
  bigNumber: { fontSize: 30, fontWeight: "900", color: "#0f172a" },
  bigUnit: {
    fontSize: 14,
    fontWeight: "900",
    color: "#334155",
    paddingBottom: 6,
  },
  smallText: { fontSize: 13, color: "#0f172a", fontWeight: "800" },

  cardGreen: {
    backgroundColor: "#16a34a",
    padding: 16,
    borderRadius: 16,
    marginBottom: 18,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  aiText: {
    color: "white",
    flex: 1,
    fontWeight: "800",
    fontSize: 14,
    lineHeight: 18,
  },

  section: {
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 10,
    color: "#0f172a",
  },

  panel: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },

  label: { marginTop: 10, fontWeight: "900", color: "#64748b", fontSize: 12 },

  dropdown: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    backgroundColor: "#f8fafc",
    paddingHorizontal: 12,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dropdownText: { flex: 1, fontWeight: "900", color: "#0f172a", fontSize: 14 },

  input: {
    backgroundColor: "#f8fafc",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    fontWeight: "800",
    color: "#0f172a",
    fontSize: 14,
  },

  button: {
    backgroundColor: "#16a34a",
    padding: 14,
    borderRadius: 14,
    marginTop: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  buttonText: { color: "white", fontWeight: "900", fontSize: 16 },

  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 110,
    gap: 10,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  bar: { flex: 1, backgroundColor: "#22c55e", borderRadius: 10 },

  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  modalSheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: "75%",
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 16,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: { fontSize: 18, fontWeight: "900", color: "#0f172a" },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    justifyContent: "center",
  },

  searchBox: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  searchInput: { flex: 1, fontWeight: "800", color: "#0f172a" },

  mealRow: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  mealRowActive: { backgroundColor: "#dcfce7" },
  mealText: { fontWeight: "800", color: "#0f172a" },
  mealTextActive: { fontWeight: "900" },
});
