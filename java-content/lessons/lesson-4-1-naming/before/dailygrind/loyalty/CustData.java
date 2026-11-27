package dailygrind.loyalty;

/** Handles customer data. */
public class CustData {
    private final String nm;
    private int n;
    private int f;

    public CustData(String nm) {
        this.nm = nm;
    }

    public void proc(int q) {
        n += q;
        while (n >= 10) {
            n -= 10;
            f++;
        }
    }

    public boolean chk() {
        return f > 0;
    }

    public void use() {
        if (f == 0) {
            throw new IllegalStateException("none");
        }
        f--;
    }

    public String getNm() {
        return nm;
    }

    public int getN() {
        return n;
    }
}
