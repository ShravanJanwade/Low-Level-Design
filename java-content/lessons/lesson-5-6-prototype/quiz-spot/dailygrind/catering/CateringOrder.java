package dailygrind.catering;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A catering order whose copy constructor is meant to make a deep copy. */
public final class CateringOrder {
    private String title;
    private int headcount;
    private final List<CateringLine> lines;
    private final List<String> notes;

    public CateringOrder(String title, int headcount) {
        this.title = Objects.requireNonNull(title, "title");
        this.headcount = headcount;
        this.lines = new ArrayList<>();
        this.notes = new ArrayList<>();
    }

    public CateringOrder(CateringOrder original) {
        this.title = original.title;
        this.headcount = original.headcount;
        this.lines = new ArrayList<>();
        for (CateringLine line : original.lines) {
            lines.add(line);
        }
        this.notes = original.notes;
    }

    public void addLine(String item, int quantity) {
        lines.add(new CateringLine(item, quantity));
    }

    public void addNote(String note) {
        notes.add(note);
    }

    public String summary() {
        return title + " for " + headcount + ": " + lines + " " + notes;
    }
}
