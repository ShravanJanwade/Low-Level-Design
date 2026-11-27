package coffeemachine.model;

/** Everything the machine can hold, with the unit it is measured in. Leave this file as it is. */
public enum Ingredient {
    COFFEE("g"),
    WATER("ml"),
    MILK("ml"),
    OAT_MILK("ml"),
    CHOCOLATE("g"),
    CARAMEL("ml");

    private final String unit;

    Ingredient(String unit) {
        this.unit = unit;
    }

    public String unit() {
        return unit;
    }
}
