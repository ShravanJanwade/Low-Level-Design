package dailygrind.menu;

import java.util.EnumSet;
import java.util.Set;

/** Collects every allergen found in any part of the menu, each listed once. */
public final class AllergenReport implements MenuVisitor<Set<Allergen>> {
    @Override
    public Set<Allergen> visit(MenuItem item) {
        Set<Allergen> found = EnumSet.noneOf(Allergen.class);
        found.addAll(item.allergens());
        return found;
    }

    @Override
    public Set<Allergen> visit(MenuSection section) {
        Set<Allergen> found = EnumSet.noneOf(Allergen.class);
        for (MenuComponent child : section.children()) {
            found.addAll(child.accept(this));
        }
        return found;
    }
}
