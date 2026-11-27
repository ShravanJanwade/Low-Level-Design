package dailygrind.menu;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;

/** A season's menu card: a title and its sections, each with its own items. */
public final class MenuCard {
    private String title;
    private final List<MenuSection> sections = new ArrayList<>();

    public MenuCard(String title) {
        this.title = Objects.requireNonNull(title, "title");
    }

    /** Copy constructor: the same title, and a new list holding a copy of every section. */
    public MenuCard(MenuCard original) {
        this(original.title);
        for (MenuSection section : original.sections) {
            sections.add(new MenuSection(section));
        }
    }

    public String title() {
        return title;
    }

    public void setTitle(String title) {
        this.title = Objects.requireNonNull(title, "title");
    }

    public MenuCard addSection(MenuSection section) {
        sections.add(Objects.requireNonNull(section, "section"));
        return this;
    }

    public List<MenuSection> sections() {
        return Collections.unmodifiableList(sections);
    }

    public MenuSection section(String name) {
        for (MenuSection section : sections) {
            if (section.name().equals(name)) {
                return section;
            }
        }
        throw new IllegalArgumentException("no section called " + name);
    }

    public String describe() {
        StringBuilder text = new StringBuilder(title);
        for (MenuSection section : sections) {
            text.append("\n  ").append(section.describe());
        }
        return text.toString();
    }
}
