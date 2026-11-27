package dailygrind.shop;

import java.util.List;
import java.util.Objects;

/** Finds the beans that satisfy a rule, however that rule was combined. */
public final class BeanSearch {
    private final List<Bean> beans;

    public BeanSearch(List<Bean> beans) {
        this.beans = List.copyOf(beans);
    }

    public List<Bean> find(Specification<Bean> rule) {
        Objects.requireNonNull(rule, "rule");
        return beans.stream().filter(rule::isSatisfiedBy).toList();
    }
}
