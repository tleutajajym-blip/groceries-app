import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, TextInput, FlatList, Image,
  TouchableOpacity, StyleSheet, StatusBar, ActivityIndicator,
} from "react-native";
import { searchProducts } from "../../services/api";
import { useApp } from "../../context/AppContext";

export default function SearchScreen({ route, navigation }) {
  const { addToCart } = useApp();
  const [query, setQuery] = useState(route?.params?.initialQuery || "");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const doSearch = useCallback(async (q) => {
    setLoading(true);
    try {
      const results = await searchProducts(q);
      setProducts(results);
    } catch (e) {
      console.warn('Search error', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => doSearch(query), 400);
    return () => clearTimeout(timer);
  }, [query, doSearch]);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      <View style={styles.searchHeader}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search Store"
            placeholderTextColor="#7C7C7C"
            value={query}
            onChangeText={setQuery}
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery("")}>
              <Text style={styles.clearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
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
              <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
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
  searchHeader: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, marginBottom: 16, gap: 8 },
  backBtn: { width: 32, height: 40, justifyContent: "center", alignItems: "center" },
  backText: { fontSize: 28, color: "#181725" },
  searchBox: {
    flex: 1, flexDirection: "row", alignItems: "center",
    backgroundColor: "#F2F3F2", borderRadius: 15, paddingHorizontal: 12, height: 48,
  },
  searchIcon: { fontSize: 15, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: "#181725" },
  clearText: { fontSize: 14, color: "#7C7C7C", paddingLeft: 6 },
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
