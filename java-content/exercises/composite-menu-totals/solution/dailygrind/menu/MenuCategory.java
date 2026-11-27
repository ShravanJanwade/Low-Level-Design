package dailygrind.menu;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A section of the menu that holds items and smaller sections; it answers by asking each entry. */
public final class MenuCategory implements MenuEntry {
    private static final String INDENT = "  ";

    private final String name;
    private final List<MenuEntry> entries;

    public MenuCategory(String name, List<MenuEntry> entries) {
        this.name = Objects.requireNonNull(name, "name");
        this.entries = List.copyOf(Objects.requireNonNull(entries, "entries"));
    }

    @Override
    public String name() {
        return name;
    }

    @Override
    public int itemCount() {
        int count = 0;
        for (MenuEntry entry : entries) {
            count += entry.itemCount();
        }
        return count;
    }

    @Override
    public long totalCents() {
        long total = 0;
        for (MenuEntry entry : entries) {
            total += entry.totalCents();
        }
        return total;
    }

    @Override
    public List<String> outline() {
        List<String> lines = new ArrayList<>();
        lines.add(name);
        for (MenuEntry entry : entries) {
            for (String line : entry.outline()) {
                lines.add(INDENT + line);
            }
        }
        return List.copyOf(lines);
    }
}
