package dailygrind.rewards;

/** A loyalty member's stamp card. Right now it only holds data. */
public class StampCard {
    private final String memberId;
    private int stamps;

    public StampCard(String memberId) {
        this.memberId = memberId;
    }

    public String getMemberId() {
        return memberId;
    }

    public int getStamps() {
        return stamps;
    }

    public void setStamps(int stamps) {
        this.stamps = stamps;
    }
}
