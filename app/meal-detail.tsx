import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  Modal,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons, Feather, MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { searchIngredientImage, findImageSync, FALLBACK_IMAGE } from "../services/unsplash";
import { getIngredientImage, INGREDIENT_FALLBACK } from "../services/ingredient-images";
import { ImageSourcePropType } from "react-native";
import {
  api,
  isOfflineMode,
  type IngredientItem,
  type IngredientCategoryItem,
  type UnitItem,
  type RecipeResponse,
} from "../services/api";

type SelectedIngredient = {
  ingredientId: number;
  name: string;
  amount: string;
  unitId: number;
};

function getIngredientSource(ingredient: IngredientItem): ImageSourcePropType {
  if (ingredient.imageUrl) return { uri: ingredient.imageUrl };
  return getIngredientImage(ingredient.name, ingredient.categoryName);
}

function IngredientCardImage({ source }: { source: ImageSourcePropType }) {
  const [src, setSrc] = useState<ImageSourcePropType>(source);
  return (
    <Image
      source={src}
      style={styles.ingredientImage}
      onError={() => setSrc(INGREDIENT_FALLBACK)}
    />
  );
}

export default function MealDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    title?: string;
    subtitle?: string;
    dishId?: string;
  }>();

  const mealTitle = params.title || "Yemek";
  const mealSubtitle = params.subtitle || "Detay";
  const dishId = params.dishId ? Number(params.dishId) : null;

  const [ingredients, setIngredients] = useState<IngredientItem[]>([]);
  const [units, setUnits] = useState<UnitItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [ingredientCategories, setIngredientCategories] = useState<IngredientCategoryItem[]>([]);
  const [newIngredientCategoryId, setNewIngredientCategoryId] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("Hepsi");
  const [portionCount, setPortionCount] = useState("4");
  const [selectedIngredients, setSelectedIngredients] = useState<SelectedIngredient[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [saving, setSaving] = useState(false);

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newIngredientName, setNewIngredientName] = useState("");
  const [newIngredientImage, setNewIngredientImage] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);

  const defaultUnitId = useMemo(() => {
    const adet = units.find(
      (u) => u.abbreviation === "adet" || u.name.toLowerCase() === "adet"
    );
    return adet?.id ?? units[0]?.id ?? 0;
  }, [units]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const [ingredientList, unitList, ingCats] = await Promise.all([
        api.getIngredients(),
        api.getUnits(),
        api.getIngredientCategories(),
      ]);

      setIngredients(ingredientList);
      setUnits(unitList);
      setIngredientCategories(ingCats);
      setOffline(isOfflineMode());
      if (ingCats.length > 0 && newIngredientCategoryId === null) {
        setNewIngredientCategoryId(ingCats[0].id);
      }

      const uniqueCategories = [
        ...new Set(ingredientList.map((i) => i.categoryName)),
      ];
      setCategories(["Hepsi", ...uniqueCategories]);

      if (dishId) {
        try {
          const recipe = await api.getRecipeByDish(dishId);
          if (recipe && recipe.items) {
            setPortionCount(String(recipe.basePortionCount));
            setSelectedIngredients(
              recipe.items.map((ri) => ({
                ingredientId: ri.ingredientId,
                name: ri.ingredientName,
                amount: String(ri.quantity),
                unitId: ri.unitId,
              }))
            );
          }
        } catch {
          // 204 No Content = no recipe yet
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Veriler yuklenemedi");
    } finally {
      setLoading(false);
    }
  };

  const filteredIngredients = useMemo(() => {
    if (selectedCategory === "Hepsi") return ingredients;
    return ingredients.filter((item) => item.categoryName === selectedCategory);
  }, [selectedCategory, ingredients]);

  const isSelected = (ingredientId: number) =>
    selectedIngredients.some((item) => item.ingredientId === ingredientId);

  const toggleIngredient = (ingredient: IngredientItem) => {
    const exists = selectedIngredients.find(
      (item) => item.ingredientId === ingredient.id
    );

    if (exists) {
      setSelectedIngredients((prev) =>
        prev.filter((item) => item.ingredientId !== ingredient.id)
      );
    } else {
      setSelectedIngredients((prev) => [
        ...prev,
        {
          ingredientId: ingredient.id,
          name: ingredient.name,
          amount: "0",
          unitId: defaultUnitId,
        },
      ]);
    }
  };

  const updateAmount = (ingredientId: number, value: string) => {
    setSelectedIngredients((prev) =>
      prev.map((item) =>
        item.ingredientId === ingredientId ? { ...item, amount: value } : item
      )
    );
  };

  const updateUnit = (ingredientId: number, unitId: number) => {
    setSelectedIngredients((prev) =>
      prev.map((item) =>
        item.ingredientId === ingredientId ? { ...item, unitId } : item
      )
    );
  };

  const removeIngredient = (ingredientId: number) => {
    setSelectedIngredients((prev) =>
      prev.filter((item) => item.ingredientId !== ingredientId)
    );
  };

  // kept for new-ingredient creation: saves a URL string into the DB imageUrl field
  const getIngredientImageUrl = (name: string): string => findImageSync(name);

  const searchImage = useCallback(async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    // First try known URL list (for DB storage)
    const knownUrl = findImageSync(trimmed);
    if (knownUrl !== FALLBACK_IMAGE) {
      setNewIngredientImage(knownUrl);
      return;
    }

    // If local image exists, no need for web search — leave newIngredientImage null
    // so the modal preview falls back to getIngredientImage(name) local asset
    const localImg = getIngredientImage(trimmed);
    if (localImg !== INGREDIENT_FALLBACK) {
      setNewIngredientImage(null);
      return;
    }

    setImageLoading(true);
    try {
      const url = await searchIngredientImage(trimmed);
      if (url && url !== FALLBACK_IMAGE) {
        setNewIngredientImage(url);
      } else {
        setNewIngredientImage(null);
      }
    } catch {
      setNewIngredientImage(null);
    } finally {
      setImageLoading(false);
    }
  }, []);

  const pickImageFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Izin Gerekli", "Galeriye erisim izni vermelisiniz.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setNewIngredientImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Izin Gerekli", "Kamera erisim izni vermelisiniz.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setNewIngredientImage(result.assets[0].uri);
    }
  };

  const addNewIngredient = async () => {
    const trimmedName = newIngredientName.trim();

    if (!trimmedName) {
      Alert.alert("Uyari", "Malzeme adi bos olamaz.");
      return;
    }

    const existing = ingredients.find(
      (item) => item.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (existing) {
      if (!isSelected(existing.id)) {
        toggleIngredient(existing);
      }
      setNewIngredientName("");
      setNewIngredientImage(null);
      setAddModalVisible(false);
      return;
    }

    try {
      setSaving(true);

      const catId = newIngredientCategoryId ?? ingredientCategories[0]?.id ?? 1;
      const finalImage = newIngredientImage || getIngredientImageUrl(trimmedName);

      const created = await api.createIngredient({
        name: trimmedName,
        categoryId: catId,
        imageUrl: finalImage,
      });

      setIngredients((prev) => [...prev, created]);
      setSelectedIngredients((prev) => [
        ...prev,
        {
          ingredientId: created.id,
          name: created.name,
          amount: "0",
          unitId: defaultUnitId,
        },
      ]);

      setNewIngredientName("");
      setNewIngredientImage(null);
      setAddModalVisible(false);
    } catch (err: any) {
      Alert.alert("Hata", err.message || "Malzeme eklenemedi");
    } finally {
      setSaving(false);
    }
  };

  const saveMeal = async () => {
    if (!dishId) {
      Alert.alert("Hata", "Yemek ID bulunamadi.");
      return;
    }

    if (selectedIngredients.length === 0) {
      Alert.alert("Uyari", "En az bir malzeme secmelisin.");
      return;
    }

    const invalidItems = selectedIngredients.filter(
      (item) => !item.amount || parseFloat(item.amount) <= 0
    );
    if (invalidItems.length > 0) {
      Alert.alert(
        "Uyari",
        `Miktar girilmemis malzemeler var: ${invalidItems.map((i) => i.name).join(", ")}`
      );
      return;
    }

    try {
      setSaving(true);
      await api.saveRecipe({
        dishId,
        basePortionCount: parseInt(portionCount, 10) || 1,
        items: selectedIngredients.map((item) => ({
          ingredientId: item.ingredientId,
          quantity: parseFloat(item.amount),
          unitId: item.unitId,
        })),
      });

      Alert.alert("Basarili", `${mealTitle} kaydedildi.`, [
        { text: "Tamam", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert("Hata", err.message || "Recete kaydedilemedi");
    } finally {
      setSaving(false);
    }
  };

  if (loading && ingredients.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1D7BF2" />
          <Text style={styles.loadingText}>Yukleniyor...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (errorMsg && ingredients.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Ionicons name="cloud-offline-outline" size={64} color="#CBD5E1" />
          <Text style={styles.errorTitle}>Baglanti Hatasi</Text>
          <Text style={styles.errorText}>{errorMsg}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadData}>
            <Feather name="refresh-cw" size={18} color="#FFFFFF" />
            <Text style={styles.retryButtonText}>Tekrar Dene</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 12 }}>
            <Text style={{ color: "#64748B", fontWeight: "600" }}>Geri Don</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {offline && (
          <View style={styles.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={16} color="#FFFFFF" />
            <Text style={styles.offlineBannerText}>
              Cevrimdisi mod - onceki veriler gosteriliyor
            </Text>
          </View>
        )}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerIcon}>
            <Ionicons name="arrow-back" size={28} color="#1D4ED8" />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Malzeme ve Porsiyon Girisi</Text>
            <Text style={styles.headerSubtitle}>
              {mealTitle} • {mealSubtitle}
            </Text>
          </View>

          <TouchableOpacity style={styles.headerIcon}>
            <Feather name="search" size={24} color="#1D4ED8" />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <TouchableOpacity
                key={category}
                style={[styles.categoryPill, active && styles.categoryPillActive]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    active && styles.categoryPillTextActive,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <MaterialIcons name="inventory-2" size={24} color="#1D7BF2" />
            <Text style={styles.sectionTitle}>Malzemeler</Text>
          </View>

          <View style={styles.grid}>
            {filteredIngredients.map((ingredient) => {
              const selected = isSelected(ingredient.id);

              return (
                <TouchableOpacity
                  key={ingredient.id}
                  style={[styles.ingredientCard, selected && styles.ingredientCardSelected]}
                  activeOpacity={0.9}
                  onPress={() => toggleIngredient(ingredient)}
                >
                  <IngredientCardImage source={getIngredientSource(ingredient)} />
                  <View style={styles.overlay} />
                  <Text style={styles.ingredientName}>{ingredient.name}</Text>

                  {selected && (
                    <View style={styles.checkBadge}>
                      <Ionicons name="checkmark-circle" size={30} color="#34D399" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={styles.addIngredientButton}
            onPress={() => setAddModalVisible(true)}
            activeOpacity={0.9}
          >
            <Ionicons name="add-circle-outline" size={20} color="#1D7BF2" />
            <Text style={styles.addIngredientText}>Yeni Malzeme Ekle</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="list" size={24} color="#1D7BF2" />
            <Text style={styles.sectionTitle}>Secilen Malzemeler</Text>
          </View>

          {selectedIngredients.map((item) => (
            <View key={item.ingredientId} style={styles.selectedCard}>
              <View style={styles.selectedHeader}>
                <View style={styles.bulletRow}>
                  <View style={styles.bullet} />
                  <Text style={styles.selectedName}>{item.name}</Text>
                </View>

                <TouchableOpacity onPress={() => removeIngredient(item.ingredientId)}>
                  <Feather name="trash-2" size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <View style={styles.formRow}>
                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>MIKTAR</Text>
                  <TextInput
                    style={styles.input}
                    value={item.amount}
                    onChangeText={(value) => updateAmount(item.ingredientId, value)}
                    keyboardType="numeric"
                    returnKeyType="done"
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.inputLabel}>BIRIM</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.unitWrap}>
                      {units.map((unit) => {
                        const active = item.unitId === unit.id;
                        return (
                          <TouchableOpacity
                            key={unit.id}
                            style={[styles.unitChip, active && styles.unitChipActive]}
                            onPress={() => updateUnit(item.ingredientId, unit.id)}
                          >
                            <Text
                              style={[
                                styles.unitChipText,
                                active && styles.unitChipTextActive,
                              ]}
                            >
                              {unit.abbreviation}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </ScrollView>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.bottomBox}>
          <View style={styles.portionRow}>
            <Text style={styles.portionLabel}>Toplam Kac Kisilik Porsiyon?</Text>
            <TextInput
              style={styles.portionInput}
              value={portionCount}
              onChangeText={setPortionCount}
              keyboardType="numeric"
              returnKeyType="done"
            />
          </View>

          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            activeOpacity={0.9}
            onPress={saveMeal}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="save-outline" size={22} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>Yemegi Kaydet</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>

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
                <Text style={styles.modalTitle}>Yeni Malzeme Ekle</Text>
                <TouchableOpacity onPress={() => setAddModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#0F172A" />
                </TouchableOpacity>
              </View>

              <Text style={styles.modalLabel}>Malzeme Adi</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Orn: Salca"
                value={newIngredientName}
                onChangeText={(text) => {
                  setNewIngredientName(text);
                  if (!text.trim()) {
                    setNewIngredientImage(null);
                  }
                }}
                onBlur={() => searchImage(newIngredientName)}
                returnKeyType="done"
              />

              <Text style={styles.modalLabel}>Gorsel</Text>
              <View style={styles.imagePreviewRow}>
                <View style={styles.imagePreviewBox}>
                  {imageLoading ? (
                    <ActivityIndicator size="small" color="#1D7BF2" />
                  ) : newIngredientImage ? (
                    <Image
                      source={{ uri: newIngredientImage }}
                      style={styles.imagePreview}
                    />
                  ) : newIngredientName.trim() ? (
                    <Image
                      source={getIngredientImage(newIngredientName.trim())}
                      style={styles.imagePreview}
                    />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <Ionicons name="image-outline" size={32} color="#94A3B8" />
                      <Text style={styles.imagePlaceholderText}>
                        Ad girince otomatik bulunur
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.imageActions}>
                  <TouchableOpacity
                    style={styles.imageActionButton}
                    onPress={pickImageFromGallery}
                  >
                    <Ionicons name="images-outline" size={20} color="#1D7BF2" />
                    <Text style={styles.imageActionText}>Galeri</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.imageActionButton}
                    onPress={takePhoto}
                  >
                    <Ionicons name="camera-outline" size={20} color="#1D7BF2" />
                    <Text style={styles.imageActionText}>Kamera</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.modalLabel}>Kategori</Text>
              <View style={styles.modalCategoryWrap}>
                {ingredientCategories.map((cat) => {
                  const active = newIngredientCategoryId === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.modalCategoryChip,
                        active && styles.modalCategoryChipActive,
                      ]}
                      onPress={() => setNewIngredientCategoryId(cat.id)}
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
                style={[styles.modalSaveButton, saving && styles.saveButtonDisabled]}
                onPress={addNewIngredient}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSaveButtonText}>Ekle</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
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
  loadingText: {
    fontSize: 16,
    color: "#64748B",
    fontWeight: "600",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerIcon: {
    width: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  categoryRow: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    backgroundColor: "#FFFFFF",
  },
  categoryPill: {
    backgroundColor: "#DBEAFE",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 999,
    marginRight: 10,
  },
  categoryPillActive: {
    backgroundColor: "#1D7BF2",
  },
  categoryPillText: {
    color: "#1D7BF2",
    fontSize: 16,
    fontWeight: "600",
  },
  categoryPillTextActive: {
    color: "#FFFFFF",
  },
  section: {
    marginTop: 12,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  ingredientCard: {
    width: "48%",
    height: 240,
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 16,
    backgroundColor: "#E2E8F0",
    position: "relative",
  },
  ingredientCardSelected: {
    borderWidth: 3,
    borderColor: "#34D399",
  },
  ingredientImage: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 70,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  ingredientName: {
    position: "absolute",
    left: 14,
    bottom: 14,
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  checkBadge: {
    position: "absolute",
    right: 10,
    bottom: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
  },
  addIngredientButton: {
    marginTop: 10,
    alignSelf: "center",
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#BFDBFE",
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minWidth: 290,
    justifyContent: "center",
  },
  addIngredientText: {
    color: "#1D7BF2",
    fontSize: 16,
    fontWeight: "700",
  },
  selectedCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: "#0F172A",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  selectedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  bullet: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: "#1D7BF2",
  },
  selectedName: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },
  formCol: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: "#64748B",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
  },
  unitWrap: {
    flexDirection: "row",
    gap: 8,
  },
  unitChip: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: "#FFFFFF",
    marginRight: 8,
  },
  unitChipActive: {
    backgroundColor: "#DBEAFE",
    borderColor: "#93C5FD",
  },
  unitChipText: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "600",
  },
  unitChipTextActive: {
    color: "#1D4ED8",
    fontWeight: "700",
  },
  bottomBox: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    padding: 16,
    marginTop: 12,
    marginBottom: 24,
  },
  portionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
    gap: 12,
  },
  portionLabel: {
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
  },
  portionInput: {
    width: 84,
    textAlign: "center",
    borderRadius: 14,
    backgroundColor: "#EFF6FF",
    paddingVertical: 12,
    fontSize: 18,
    fontWeight: "800",
    color: "#1D4ED8",
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },
  saveButton: {
    backgroundColor: "#1D7BF2",
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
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
  imagePreviewRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  imagePreviewBox: {
    width: 100,
    height: 100,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
  },
  imagePreview: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    padding: 8,
  },
  imagePlaceholderText: {
    fontSize: 10,
    color: "#94A3B8",
    textAlign: "center",
    fontWeight: "600",
  },
  imageActions: {
    flex: 1,
    gap: 8,
  },
  imageActionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#DBEAFE",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#F0F7FF",
  },
  imageActionText: {
    color: "#1D7BF2",
    fontWeight: "700",
    fontSize: 14,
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
  modalSaveButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },
});
