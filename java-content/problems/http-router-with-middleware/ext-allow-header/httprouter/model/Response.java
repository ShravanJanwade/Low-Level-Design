package httprouter.model;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** An immutable response: a status code, a body and headers. */
public record Response(int status, String body, Map<String, String> headers) {
    private static final int LOWEST_STATUS = 100;
    private static final int HIGHEST_STATUS = 599;

    public Response {
        if (status < LOWEST_STATUS || status > HIGHEST_STATUS) {
            throw new IllegalArgumentException("A status is from 100 to 599, got " + status);
        }
        Objects.requireNonNull(body, "body");
        headers = Map.copyOf(headers);
    }

    public static Response of(int status, String body) {
        return new Response(status, body, Map.of());
    }

    public static Response ok(String body) {
        return of(200, body);
    }

    /** No route matches the path. */
    public static Response notFound() {
        return of(404, "Not Found");
    }

    /** A route matches the path, but none of its handlers takes this method. */
    public static Response methodNotAllowed() {
        return of(405, "Method Not Allowed");
    }

    public Optional<String> header(String name) {
        return Optional.ofNullable(headers.get(name));
    }

    /** A copy with one more header, or a new value for an existing one. */
    public Response withHeader(String name, String value) {
        Map<String, String> more = new HashMap<>(headers);
        more.put(Objects.requireNonNull(name, "name"), Objects.requireNonNull(value, "value"));
        return new Response(status, body, more);
    }
}
