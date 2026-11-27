package dailygrind.stock;

/** The observer side: anything that wants to hear when an ingredient's stock changes. */
public interface StockListener {
    /** Called after every change, with the ingredient and the units now left. */
    void stockChanged(String ingredient, int unitsLeft);
}
