package coffeemachine.model;

import java.util.Objects;

/** What the machine hands over: the drink's name and what it costs, in cents. Leave this file as it is. */
public record Cup(String name, long priceCents) {
    public Cup {
        Objects.requireNonNull(name, "name");
        if (priceCents < 0) {
            throw new IllegalArgumentException("A price cannot be negative, got " + priceCents);
        }
    }
}
