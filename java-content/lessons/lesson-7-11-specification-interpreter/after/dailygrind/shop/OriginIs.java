package dailygrind.shop;

import java.util.Objects;

/** Satisfied by beans grown in one country, such as Kenya. */
public record OriginIs(String origin) implements Specification<Bean> {
    public OriginIs {
        Objects.requireNonNull(origin, "origin");
    }

    @Override
    public boolean isSatisfiedBy(Bean bean) {
        return bean.origin().equalsIgnoreCase(origin);
    }

    @Override
    public String toString() {
        return "origin = \"" + origin + "\"";
    }
}
