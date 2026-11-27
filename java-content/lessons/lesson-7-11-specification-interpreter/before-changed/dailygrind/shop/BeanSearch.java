package dailygrind.shop;

import java.util.List;

/** Finds beans for the shop's shelves. Every new shelf adds another finder method. */
public final class BeanSearch {
    private final List<Bean> beans;

    public BeanSearch(List<Bean> beans) {
        this.beans = List.copyOf(beans);
    }

    public List<Bean> fromOrigin(String origin) {
        return beans.stream().filter(bean -> bean.origin().equals(origin)).toList();
    }

    public List<Bean> inStockUnder(long limitCents) {
        return beans.stream().filter(bean -> bean.inStock() && bean.priceCents() < limitCents).toList();
    }

    public List<Bean> fromOriginUnder(String origin, long limitCents) {
        return beans.stream()
                .filter(bean -> bean.origin().equals(origin) && bean.priceCents() < limitCents)
                .toList();
    }

    public List<Bean> inStockFromOriginUnder(String origin, long limitCents) {
        return beans.stream()
                .filter(bean -> bean.inStock() && bean.origin().equals(origin))
                .filter(bean -> bean.priceCents() < limitCents)
                .toList();
    }

    public List<Bean> decafUnder(long limitCents) {
        return beans.stream().filter(bean -> bean.decaf() && bean.priceCents() < limitCents).toList();
    }

    public List<Bean> inStockFromOrigin(String origin) {
        return beans.stream().filter(bean -> bean.inStock() && bean.origin().equals(origin)).toList();
    }
}
