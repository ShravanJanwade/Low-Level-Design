package dailygrind.catering;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

/** A draft catering order: a title, a headcount and the lines the kitchen will prepare. */
public final class CateringOrder {
    private String title;
    private int headcount;
    private final List<CateringLine> lines;
    private final List<String> notes = new ArrayList<>();

    public CateringOrder(String title, int headcount, List<CateringLine> lines) {
        this.title = Objects.requireNonNull(title, "title");
        setHeadcount(headcount);
        this.lines = new ArrayList<>(lines);
    }

    public String title() {
        return title;
    }

    public void setTitle(String title) {
        this.title = Objects.requireNonNull(title, "title");
    }

    public int headcount() {
        return headcount;
    }

    public void setHeadcount(int headcount) {
        if (headcount < 1) {
            throw new IllegalArgumentException("headcount must be at least 1");
        }
        this.headcount = headcount;
    }

    public List<CateringLine> lines() {
        return Collections.unmodifiableList(lines);
    }

    public CateringLine line(String item) {
        for (CateringLine line : lines) {
            if (line.item().equals(item)) {
                return line;
            }
        }
        throw new IllegalArgumentException("no line for " + item);
    }

    public void addNote(String note) {
        notes.add(Objects.requireNonNull(note, "note"));
    }

    public List<String> notes() {
        return Collections.unmodifiableList(notes);
    }

    public String summary() {
        String items = lines.stream().map(CateringLine::toString).collect(Collectors.joining(", "));
        String dietary = notes.isEmpty() ? "" : " (" + String.join(", ", notes) + ")";
        return title + " for " + headcount + ": " + items + dietary;
    }
}
