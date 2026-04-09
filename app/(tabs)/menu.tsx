import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  StatusBar,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  ImageSourcePropType,
} from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  api,
  isOfflineMode,
  type Dish,
  type DishCategory,
  type DishCreateRequest,
} from "../../services/api";
import { getDishImage, FALLBACK } from "../../services/dish-images";

function getCardSource(dish: Dish): ImageSourcePropType {
  if (dish.imageUrl) return { uri: dish.imageUrl };
  return getDishImage(dish.name, dish.categoryName);
}

function CardImage({ source }: { source: ImageSourcePropType }) {
  const [src, setSrc] = useState<ImageSourcePropType>(source);
  return (
    <Image
      source={src}
      style={styles.cardImage}
      onError={() => setSrc(FALLBACK)}
    />
  );
}

export default function MenuScreen() {
  const [categories, setCategories] = useState<DishCategory[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null
  );

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newMealTitle, setNewMealTitle] = useState("");
  const [newMealSubtitle, setNewMealSubtitle] = useState("");
  const [newMealCategoryId, setNewMealCategoryId] = useState<number | null>(
    null
  );
  const [saving, setSaving] = useState(false);

  const router = useRouter();

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const [cats, ds] = await Promise.all([
        api.getCategories(),
        api.getDishes(),
      ]);
      setCategories(cats);
      setDishes(ds);
      setOffline(isOfflineMode());
      if (cats.length > 0 && newMealCategoryId === null) {
        setNewMealCategoryId(cats[0].id);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Veriler yuklenemedi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredDishes = useMemo(() => {
    if (selectedCategoryId === null) return dishes;
    return dishes.filter((d) => d.categoryId === selectedCategoryId);
  }, [selectedCategoryId, dishes]);

  const addMeal = async () => {
    const title = newMealTitle.trim();
    const subtitle = newMealSubtitle.trim();

    if (!title) {
      Alert.alert("Uyari", "Yemek adi bos olamaz.");
      return;
    }
    if (!newMealCategoryId) {
      Alert.alert("Uyari", "Kategori secilmelidir.");
      return;
    }

    const request: DishCreateRequest = {
      name: title,
      description: subtitle || undefined,
      categoryId: newMealCategoryId,
    };

    try {
      setSaving(true);
      await api.createDish(request);
      setNewMealTitle("");
      setNewMealSubtitle("");
      setSelectedCategoryId(null);
      setAddModalVisible(false);
      await loadData();
    } catch (err: any) {
      Alert.alert("Hata", err.message || "Yemek eklenemedi");
    } finally {
      setSaving(false);
    }
  };

  const renderMealCard = ({ item }: { item: Dish }) => (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <Text style={styles.cardTitle}>{item.name}</Text>
        <Text style={styles.cardSubtitle}>
          {item.description || item.categoryName}
        </Text>

        <TouchableOpacity
          style={styles.detailButton}
          activeOpacity={0.85}
          onPress={() =>
            router.push({
              pathname: "/meal-detail",
              params: {
                dishId: item.id.toString(),
                title: item.name,
                subtitle: item.description || item.categoryName,
              },
            })
          }
        >
          <Text style={styles.detailButtonText}>Detaylar</Text>
          <Feather name="chevron-right" size={18} color="#1D7BF2" />
        </TouchableOpacity>
      </View>

      <CardImage source={getCardSource(item)} />
    </View>
  );

  if (loading && dishes.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1D7BF2" />
          <Text style={styles.loadingText}>Yukleniyor...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (errorMsg && dishes.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.loadingContainer}>
          <Ionicons name="cloud-offline-outline" size={64} color="#CBD5E1" />
          <Text style={styles.errorTitle}>Baglanti Hatasi</Text>
          <Text style={styles.errorText}>{errorMsg}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadData}>
            <Feather name="refresh-cw" size={18} color="#FFFFFF" />
            <Text style={styles.retryButtonText}>Tekrar Dene</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {offline && (
          <View style={styles.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={16} color="#FFFFFF" />
            <Text style={styles.offlineBannerText}>
              Cevrimdisi mod - onceki veriler gosteriliyor
            </Text>
          </View>
        )}
        <View style={styles.header}>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="menu-outline" size={30} color="#0F172A" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Yemek Listesi</Text>

          <TouchableOpacity style={styles.iconButton} onPress={loadData}>
            <Feather name="refresh-cw" size={24} color="#0F172A" />
          </TouchableOpacity>
        </View>

        <View style={styles.tabsContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsWrapper}
          >
            <TouchableOpacity
              style={styles.tabItem}
              onPress={() => setSelectedCategoryId(null)}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.tabText,
                  selectedCategoryId === null && styles.tabTextActive,
                ]}
              >
                Hepsi
              </Text>
              {selectedCategoryId === null && <View style={styles.activeTabLine} />}
            </TouchableOpacity>

            {categories.map((cat) => {
              const active = selectedCategoryId === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.tabItem}
                  onPress={() => setSelectedCategoryId(cat.id)}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {cat.name}
                  </Text>
                  {active && <View style={styles.activeTabLine} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {filteredDishes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="restaurant-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyText}>Henuz yemek eklenmemis</Text>
          </View>
        ) : (
          <FlatList
            data={filteredDishes}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderMealCard}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        )}

        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.9}
          onPress={() => setAddModalVisible(true)}
        >
          <Ionicons name="add" size={34} color="#FFFFFF" />
        </TouchableOpacity>

        <Modal visible={addModalVisible} animationType="slide" transparent>
          <KeyboardAvoidingView
            style={styles.modalRoot}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={0}
          >
            <Pressable
              style={styles.modalOverlay}
              onPress={() => setAddModalVisible(false)}
            />

            <View style={styles.modalSheet}>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
              >
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Yeni Yemek Ekle</Text>
                  <TouchableOpacity onPress={() => setAddModalVisible(false)}>
                    <Ionicons name="close" size={24} color="#0F172A" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.modalLabel}>Yemek Adi</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Orn: Tavuk Sote"
                  value={newMealTitle}
                  onChangeText={setNewMealTitle}
                  returnKeyType="next"
                />

                <Text style={styles.modalLabel}>Aciklama</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Orn: Ana yemek"
                  value={newMealSubtitle}
                  onChangeText={setNewMealSubtitle}
                  returnKeyType="done"
                />

                <Text style={styles.modalLabel}>Kategori</Text>
                <View style={styles.modalCategoryWrap}>
                  {categories.map((cat) => {
                    const active = newMealCategoryId === cat.id;
                    return (
                      <TouchableOpacity
                        key={cat.id}
                        style={[
                          styles.modalCategoryChip,
                          active && styles.modalCategoryChipActive,
                        ]}
                        onPress={() => setNewMealCategoryId(cat.id)}
                      >
                        <Text
                          style={[
                            styles.modalCategoryChipText,
                            active && styles.modalCategoryChipTextActive,
                          ]}
                        >
                          {cat.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <TouchableOpacity
                  style={[
                    styles.modalSaveButton,
                    saving && styles.modalSaveButtonDisabled,
                  ]}
                  onPress={addMeal}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.modalSaveButtonText}>Yemegi Ekle</Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F8FAFC" },
  container: { flex: 1, backgroundColor: "#F8FAFC" },

  offlineBanner: {
    backgroundColor: "#F59E0B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 8,
  },
  offlineBannerText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 32,
  },
  loadingText: {
    fontSize: 16,
    color: "#64748B",
    fontWeight: "600",
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
  },
  errorText: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#1D7BF2",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  header: {
    height: 86,
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  iconButton: {
    width: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
  },

  tabsContainer: {
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  tabsWrapper: {
    flexDirection: "row",
    paddingHorizontal: 8,
  },
  tabItem: {
    paddingTop: 16,
    paddingBottom: 10,
    paddingHorizontal: 10,
    marginHorizontal: 6,
    alignItems: "center",
  },
  tabText: {
    fontSize: 17,
    fontWeight: "500",
    color: "#64748B",
  },
  tabTextActive: {
    color: "#1D7BF2",
    fontWeight: "700",
  },
  activeTabLine: {
    marginTop: 10,
    height: 4,
    width: "100%",
    borderRadius: 999,
    backgroundColor: "#1D7BF2",
  },

  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 120,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    color: "#94A3B8",
    fontWeight: "600",
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
    marginBottom: 18,
    shadowColor: "#0F172A",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    alignItems: "center",
  },
  cardLeft: {
    flex: 1,
    paddingRight: 14,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 16,
    color: "#64748B",
    lineHeight: 22,
    marginBottom: 20,
  },
  detailButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#E8F1FE",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 16,
  },
  detailButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1D7BF2",
  },
  cardImage: {
    width: 155,
    height: 140,
    borderRadius: 18,
    backgroundColor: "#E2E8F0",
  },

  fab: {
    position: "absolute",
    right: 22,
    bottom: 88,
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#1D7BF2",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1D7BF2",
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },

  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    maxHeight: "78%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 8,
    marginTop: 10,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
  },
  modalCategoryWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  modalCategoryChip: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 8,
    marginBottom: 8,
  },
  modalCategoryChipActive: {
    backgroundColor: "#DBEAFE",
    borderColor: "#93C5FD",
  },
  modalCategoryChipText: {
    color: "#334155",
    fontWeight: "600",
  },
  modalCategoryChipTextActive: {
    color: "#1D4ED8",
    fontWeight: "700",
  },
  modalSaveButton: {
    marginTop: 18,
    backgroundColor: "#1D7BF2",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  modalSaveButtonDisabled: {
    opacity: 0.6,
  },
  modalSaveButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },
});
