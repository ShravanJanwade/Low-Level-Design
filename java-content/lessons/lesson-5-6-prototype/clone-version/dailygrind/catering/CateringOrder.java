package dailygrind.catering;

import java.util.ArrayList;
import java.util.List;

/** The same order, copied with clone(). It works, but look at what it takes. */
public final class CateringOrder implements Cloneable {
    private String title;
    private int headcount;
    private List<CateringLine> lines; // cannot be final: clone() has to replace it

    public CateringOrder(String title, int headcount, List<CateringLine> lines) {
        this.title = title;
        this.headcount = headcount;
        this.lines = new ArrayList<>(lines);
    }

    @Override
    public CateringOrder clone() {
        try {
            // super.clone() copies every field, shallowly, and runs no constructor.
            CateringOrder copy = (CateringOrder) super.clone();
            copy.lines = new ArrayList<>();
            for (CateringLine line : lines) {
                copy.lines.add(line.clone());
            }
            return copy;
        } catch (CloneNotSupportedException e) {
            throw new AssertionError("CateringOrder implements Cloneable", e);
        }
    }

    public List<CateringLine> lines() {
        return lines;
    }

    public String summary() {
        return title + " for " + headcount + ": " + lines;
    }
}
