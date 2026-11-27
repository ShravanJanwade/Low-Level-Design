/** One cup size priced two ways: a factory that builds a strategy object, and an enum constant. */
public class Main {
    interface SizePricing {
        long priceCents(long basePriceCents);
    }

    static final class MediumPricing implements SizePricing {
        @Override
        public long priceCents(long basePriceCents) {
            return basePriceCents + 50;
        }
    }

    enum CupSize {
        SMALL(0),
        MEDIUM(50),
        LARGE(80);

        private final long surchargeCents;

        CupSize(long surchargeCents) {
            this.surchargeCents = surchargeCents;
        }

        long priceCents(long basePriceCents) {
            return basePriceCents + surchargeCents;
        }
    }

    static SizePricing create(String size) {
        if (size.equals("MEDIUM")) {
            return new MediumPricing();
        }
        throw new IllegalArgumentException("Unknown size: " + size);
    }

    public static void main(String[] args) {
        System.out.println(create("MEDIUM").priceCents(400) == CupSize.MEDIUM.priceCents(400));
        System.out.println(create("MEDIUM") == create("MEDIUM"));
        System.out.println(CupSize.valueOf("MEDIUM") == CupSize.MEDIUM);
        System.out.println(CupSize.values().length);
    }
}
