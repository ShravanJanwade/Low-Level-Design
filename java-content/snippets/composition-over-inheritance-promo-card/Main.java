public class Main {
    static class StampCard {
        private int stamps;

        void stamp() {
            stamps++;
        }

        void stampAll(int drinks) {
            for (int i = 0; i < drinks; i++) {
                stamp();
            }
        }

        int stamps() {
            return stamps;
        }
    }

    static class PromoCard extends StampCard {
        int given;

        @Override
        void stamp() {
            given++;
            super.stamp();
        }

        @Override
        void stampAll(int drinks) {
            given += drinks;
            super.stampAll(drinks);
        }
    }

    public static void main(String[] args) {
        PromoCard card = new PromoCard();
        card.stamp();
        card.stampAll(3);
        System.out.println(card.stamps() + " " + card.given);
    }
}
