package dailygrind.orders;

/** The order stages as an enum: each constant overrides only the requests it accepts. */
public enum Stage {
    PLACED {
        @Override
        public Stage pay() {
            return PAID;
        }

        @Override
        public Stage cancel() {
            return CANCELLED;
        }
    },
    PAID {
        @Override
        public Stage bump() {
            return READY;
        }

        @Override
        public Stage cancel() {
            return CANCELLED;
        }
    },
    READY {
        @Override
        public Stage bump() {
            return COLLECTED;
        }
    },
    COLLECTED,
    CANCELLED;

    // No cents parameter: one PAID constant is shared by every order, so it cannot keep a payment.
    public Stage pay() {
        throw rejected("pay for");
    }

    public Stage bump() {
        throw rejected("bump");
    }

    public Stage cancel() {
        throw rejected("cancel");
    }

    private IllegalStateException rejected(String request) {
        return new IllegalStateException("Cannot " + request + " a " + name() + " order");
    }
}
