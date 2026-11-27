package dailygrind.loyalty;

import java.util.Map;
import java.util.Optional;

/** The café's registered customers, looked up by phone number. */
public final class Customers {
    private final Map<String, Customer> byPhone;

    public Customers(Map<String, Customer> byPhone) {
        this.byPhone = Map.copyOf(byPhone);
    }

    public Optional<Customer> findByPhone(String phone) {
        return Optional.ofNullable(byPhone.get(phone));
    }
}
