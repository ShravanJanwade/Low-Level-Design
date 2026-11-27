package dailygrind.notify;

import java.util.Objects;

/** A customer who wants to hear when an order is ready. The phone number may be missing. */
public record Customer(String name, String email, String phone) {
    public Customer {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(email, "email");
    }

    public boolean hasPhone() {
        return phone != null && !phone.isBlank();
    }
}
