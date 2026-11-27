package dailygrind.menu;

import java.util.Set;

/** Collects every allergen found in any part of the menu, each listed once. */
public final class AllergenReport implements MenuVisitor<Set<Allergen>> {
    @Override
    public Set<Allergen> visit(MenuItem item) {
        throw new UnsupportedOperationException("Return a new set holding the item's allergens");
    }

    @Override
    public Set<Allergen> visit(MenuSection section) {
        throw new UnsupportedOperationException("Merge the allergen sets of all the section's children");
    }
}
