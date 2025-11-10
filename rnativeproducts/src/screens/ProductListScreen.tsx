import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { logoutUser } from '@/store/authSlice';
import { resetProductsState, fetchProducts, createProduct, deleteProduct } from '@/store/productsSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { ProductPayload } from '@/types/product';
import { RootStackParamList } from '@/navigation/types';

const defaultForm: ProductPayload = {
  name: '',
  description: '',
  price: 0,
};

const ProductListScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { items, status } = useAppSelector((state) => state.products);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form, setForm] = useState<ProductPayload>(defaultForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    navigation.setOptions({
      headerTitle: 'Products',
      headerRight: () => (
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const sortedProducts = useMemo(
    () =>
      [...items].sort((a, b) => {
        const firstDate = a.updatedAt ?? a.createdAt ?? '';
        const secondDate = b.updatedAt ?? b.createdAt ?? '';
        return secondDate.localeCompare(firstDate);
      }),
    [items],
  );

  const loadProducts = useCallback(async () => {
    const resultAction = await dispatch(fetchProducts());
    if (fetchProducts.rejected.match(resultAction)) {
      const message =
        (resultAction.payload as string) ??
        resultAction.error.message ??
        'Unable to fetch products.';
      Alert.alert('Error', message);
    }
  }, [dispatch]);

  useEffect(() => {
    if (status === 'idle') {
      void loadProducts();
    }
  }, [status, loadProducts]);

  useFocusEffect(
    useCallback(() => {
      void loadProducts();
    }, [loadProducts]),
  );

  const resetForm = () => {
    setForm(defaultForm);
    setIsModalVisible(false);
  };

  const handleInputChange = (key: keyof ProductPayload, value: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: key === 'price' ? Number(value) : value,
    }));
  };

  const validateForm = (): string | null => {
    const trimmedName = form.name.trim();
    const trimmedDescription = form.description.trim();
    const priceValue = Number(form.price);

    if (!trimmedName) return 'Name is required.';
    if (trimmedName.length > 120) return 'Name cannot exceed 120 characters.';
    if (trimmedDescription.length > 500) return 'Description cannot exceed 500 characters.';
    if (Number.isNaN(priceValue) || priceValue <= 0) return 'Price must be a positive number.';
    if (!Number.isInteger(Math.round(priceValue * 100)))
      return 'Price must have up to two decimals.';
    return null;
  };

  const handleCreateProduct = async () => {
    const validationMessage = validateForm();
    if (validationMessage) {
      Alert.alert('Validation', validationMessage);
      return;
    }

    setIsSubmitting(true);
    const payload: ProductPayload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(Number(form.price).toFixed(2)),
    };

    const resultAction = await dispatch(createProduct(payload));
    setIsSubmitting(false);

    if (createProduct.fulfilled.match(resultAction)) {
      Alert.alert('Success', 'Product created successfully.');
      resetForm();
    } else {
      const message =
        (resultAction.payload as string) ??
        resultAction.error.message ??
        'Unable to create product.';
      Alert.alert('Error', message);
    }
  };

  const handleDeleteProduct = async (productId: string, productName: string) => {
    Alert.alert(
      'Delete product',
      `Are you sure you want to delete "${productName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const resultAction = await dispatch(deleteProduct(productId));
            if (deleteProduct.fulfilled.match(resultAction)) {
              Alert.alert('Deleted', 'Product has been deleted.');
            } else {
              const message =
                (resultAction.payload as string) ??
                resultAction.error.message ??
                'Unable to delete product.';
              Alert.alert('Error', message);
            }
          },
        },
      ],
      { cancelable: true },
    );
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(resetProductsState());
  };

  const renderProduct = ({ item }: { item: (typeof sortedProducts)[number] }) => (
    <View style={styles.productCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productPrice}>{`$${item.price.toFixed(2)}`}</Text>
      </View>
      <Text style={styles.productDescription}>{item.description}</Text>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => void handleDeleteProduct(item.id, item.name)}
      >
        <Text style={styles.deleteButtonText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {status === 'loading' && items.length === 0 ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#0f172a" />
          </View>
        ) : (
          <FlatList
            data={sortedProducts}
            keyExtractor={(item) => item.id}
            renderItem={renderProduct}
            contentContainerStyle={sortedProducts.length === 0 ? styles.emptyState : styles.listContent}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No products yet. Create your first product!</Text>
            }
            refreshControl={
              <RefreshControl
                refreshing={status === 'loading'}
                onRefresh={() => {
                  void loadProducts();
                }}
              />
            }
          />
        )}

        <TouchableOpacity style={styles.fab} onPress={() => setIsModalVisible(true)}>
          <Text style={styles.fabText}>＋</Text>
        </TouchableOpacity>

        <Modal visible={isModalVisible} animationType="slide" transparent statusBarTranslucent>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Create product</Text>
              <TextInput
                placeholder="Name"
                value={form.name}
                onChangeText={(value) => handleInputChange('name', value)}
                style={styles.modalInput}
              />
              <TextInput
                placeholder="Description"
                value={form.description}
                onChangeText={(value) => handleInputChange('description', value)}
                style={[styles.modalInput, styles.modalTextarea]}
                multiline
                numberOfLines={3}
              />
              <TextInput
                placeholder="Price"
                value={form.price ? String(form.price) : ''}
                onChangeText={(value) => handleInputChange('price', value)}
                style={styles.modalInput}
                keyboardType="decimal-pad"
              />
              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.secondaryButton} onPress={resetForm}>
                  <Text style={styles.secondaryButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.primaryButton, isSubmitting ? styles.buttonDisabled : undefined]}
                  onPress={() => void handleCreateProduct()}
                  disabled={isSubmitting}
                >
                  <Text style={styles.primaryButtonText}>
                    {isSubmitting ? 'Saving...' : 'Create'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 120,
  },
  emptyState: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  productDescription: {
    fontSize: 14,
    color: '#475569',
  },
  deleteButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#ef4444',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  deleteButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  fabText: {
    color: '#ffffff',
    fontSize: 32,
    lineHeight: 32,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    gap: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0f172a',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
  },
  modalTextarea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  secondaryButton: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5f5',
  },
  secondaryButtonText: {
    color: '#0f172a',
    fontWeight: '600',
  },
  primaryButton: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#0f172a',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  logoutText: {
    color: '#ef4444',
    fontWeight: '600',
    fontSize: 15,
  },
});

export default ProductListScreen;

