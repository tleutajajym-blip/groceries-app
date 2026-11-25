import React, { useState, useEffect } from "react";
import {
  View, Text, FlatList, Image, TouchableOpacity,
  StyleSheet, StatusBar, ActivityIndicator,
} from "react-native";
import { fetchByCategory, CATEGORIES } from "../../services/api";
import { useApp } from "../../context/AppContext";

export default function CategoriesScreen({ route, navigation }) {
  const { addToCart } = useApp();
  const categoryTitle = route?.params?.category || "Groceries";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cat = CATEGORIES.find((c) => c.title === categoryTitle);
    const apiKey = cat?.apiKey || 'groceries';
    fetchByCategory(apiKey, 20)
      .then(setProducts)
      .catch((e) => console.warn('Category error', e))
      .finally(() => setLoading(false));
  }, [categoryTitle]);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.iconBtn}>
          <Text style={styles.iconText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{categoryTitle}</Text>
        <TouchableOpacity onPress={() => navigation?.navigate?.("Search")} style={styles.iconBtn}>
          <Text style={styles.filterIcon}>⚙</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#53B175" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<Text style={styles.emptyText}>Тауар табылмады</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => navigation?.navigate?.("ProductDetails", { product: item })}
            >
              <Image source={{ uri: item.image }} style={styles.image} resizeMode="contain" />
              <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.unit}>{item.unit}</Text>
              <View style={styles.bottom}>
                <Text style={styles.price}>{item.price}</Text>
                <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(item)}>
                  <Text style={styles.addText}>+</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF", paddingTop: 14 },
  topBar: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 18, marginBottom: 16,
  },
  iconBtn: { width: 36, height: 36, justifyContent: "center", alignItems: "center" },
  iconText: { fontSize: 28, color: "#181725", fontWeight: "500" },
  filterIcon: { fontSize: 20, color: "#181725" },
  title: { fontSize: 19, fontWeight: "700", color: "#181725" },
  list: { paddingHorizontal: 18, paddingBottom: 30 },
  row: { justifyContent: "space-between", marginBottom: 14 },
  card: {
    width: "48%", borderWidth: 1, borderColor: "#E2E2E2",
    borderRadius: 18, padding: 14, backgroundColor: "#FFFFFF",
  },
  image: { width: "100%", height: 85, marginBottom: 10 },
  name: { fontSize: 15, fontWeight: "700", color: "#181725" },
  unit: { fontSize: 13, color: "#7C7C7C", marginTop: 4, marginBottom: 12 },
  bottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  price: { fontSize: 16, fontWeight: "700", color: "#181725" },
  addBtn: {
    width: 40, height: 40, borderRadius: 14, backgroundColor: "#53B175",
    justifyContent: "center", alignItems: "center",
  },
  addText: { color: "#FFFFFF", fontSize: 20, fontWeight: "600" },
  emptyText: { textAlign: "center", color: "#7C7C7C", fontSize: 15, marginTop: 40 },
});
