package dailygrind.counter;

import java.util.Objects;

/** Where a delivery goes: street, city and postcode always travel together, so they are one type. */
public record Address(String street, String city, String postcode) {
    private static final String LOCAL_POSTCODE_PREFIX = "97";

    public Address {
        Objects.requireNonNull(street, "street");
        Objects.requireNonNull(city, "city");
        Objects.requireNonNull(postcode, "postcode");
    }

    public boolean isLocal() {
        return postcode.startsWith(LOCAL_POSTCODE_PREFIX);
    }

    public String oneLine() {
        return street + ", " + city + " " + postcode;
    }
}
