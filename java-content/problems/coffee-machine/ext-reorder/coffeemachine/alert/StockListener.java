package coffeemachine.alert;

/** Anything that wants to hear when a brew takes an ingredient below its threshold. */
public interface StockListener {
    void onLowStock(LowStockAlert alert);
}
