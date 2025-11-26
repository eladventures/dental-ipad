import { useSdk } from '@lfh/sdk/core';
import { useActiveOrganization } from '@lfh/sdk/organizations';

/**
 * Composable for managing inventory stocks
 * Creates inventory-stocks which automatically creates associated inventory-stock-configurations
 */
export function useInventoryStocks() {
  const sdk = useSdk();
  const activeOrganization = useActiveOrganization();

  /**
   * Check if a stock already exists for the given combination
   *
   * @param variant - Variant SKU/ID
   * @param stockRoom - Stock room name
   * @param warehouse - Warehouse ID
   * @returns Existing stock item or null
   */
  const checkExistingStock = async (variant: string, stockRoom: string, warehouse: string) => {
    try {
      const existing = await sdk.get('inventory-stocks', {
        variant,
        stockRoom,
        warehouse,
      });
      return existing;
    } catch (error) {
      // If not found, return null
      return null;
    }
  };

  /**
   * Create a single inventory stock
   * This will create both inventory-stocks and inventory-stock-configurations in the backend
   *
   * @param data - Stock data including variant, stockRoom, warehouse, and initialStock
   * @returns Created stock item or existing stock info
   */
  const handleCreate = async (data: any) => {
    // Prepare stock data with required fields
    const stockData = {
      variant: data.variant,
      stockRoom: data.stockRoom,
      warehouse: data.warehouse || activeOrganization.value?.parent || activeOrganization.value?.id,
      initialStock: data.initialStockCount || data.initialStock || 0,
    };

    // Check if stock already exists
    const existing = await checkExistingStock(
      stockData.variant,
      stockData.stockRoom,
      stockData.warehouse
    );

    if (existing) {
      // Return existing stock with a flag indicating it's a duplicate
      return {
        ...existing,
        _isDuplicate: true,
        _message: `Stock already exists for this combination`,
      };
    }

    // Create the stock (backend will also create stock-configuration)
    try {
      const created = await sdk.create('inventory-stocks', stockData);
      return {
        ...created,
        _isDuplicate: false,
      };
    } catch (error: any) {
      // Handle duplicate key error that might slip through
      if (error?.message?.includes('E11000') || error?.message?.includes('duplicate key')) {
        // Fetch the existing stock to return it
        const existingStock = await checkExistingStock(
          stockData.variant,
          stockData.stockRoom,
          stockData.warehouse
        );
        return {
          ...existingStock,
          _isDuplicate: true,
          _message: `Stock already exists (caught during creation)`,
        };
      }
      // Re-throw other errors
      throw error;
    }
  };

  /**
   * Create multiple inventory stocks in batch with duplicate detection
   *
   * @param dataArray - Array of stock data objects
   * @returns Object with created stocks, duplicates, and summary
   */
  const handleCreateBatch = async (dataArray: any[]) => {
    const results = await Promise.all(
      dataArray.map(async (data) => {
        try {
          return await handleCreate(data);
        } catch (error: any) {
          return {
            _error: true,
            _message: error.message || 'Failed to create stock',
            _data: data,
          };
        }
      })
    );

    // Separate results into created, duplicates, and errors
    const created = results.filter(r => !r._isDuplicate && !r._error);
    const duplicates = results.filter(r => r._isDuplicate);
    const errors = results.filter(r => r._error);

    return {
      created,
      duplicates,
      errors,
      summary: {
        total: dataArray.length,
        created: created.length,
        duplicates: duplicates.length,
        errors: errors.length,
      },
    };
  };

  return {
    handleCreate,
    handleCreateBatch,
    checkExistingStock,
  };
}
