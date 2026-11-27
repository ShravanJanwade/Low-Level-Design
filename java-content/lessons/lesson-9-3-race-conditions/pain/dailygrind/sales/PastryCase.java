package dailygrind.sales;

/** The pastry case: a fixed number of croissants each morning, shared by every till. */
public final class PastryCase {
    private int croissants;

    public PastryCase(int croissants) {
        if (croissants < 0) {
            throw new IllegalArgumentException("Croissants cannot be negative: " + croissants);
        }
        this.croissants = croissants;
    }

    /** Sells one croissant if any are left; returns whether the customer got one. */
    public boolean sellCroissant() {
        if (croissants > 0) {
            croissants--;
            return true;
        }
        return false;
    }

    public int left() {
        return croissants;
    }
}
