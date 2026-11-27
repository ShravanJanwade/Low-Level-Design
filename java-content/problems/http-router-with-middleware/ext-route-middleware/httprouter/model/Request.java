package httprouter.model;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** An immutable request: method, path, headers, and the path parameters the router found. */
public record Request(Method method, String path, Map<String, String> headers, Map<String, String> params) {
    public Request {
        Objects.requireNonNull(method, "method");
        Objects.requireNonNull(path, "path");
        if (!path.startsWith("/")) {
            throw new IllegalArgumentException("A path starts with /, not " + path);
        }
        headers = Map.copyOf(headers);
        params = Map.copyOf(params);
    }

    /** A request with no headers and no parameters yet. */
    public static Request of(Method method, String path) {
        return new Request(method, path, Map.of(), Map.of());
    }

    public Optional<String> header(String name) {
        return Optional.ofNullable(headers.get(name));
    }

    public Optional<String> param(String name) {
        return Optional.ofNullable(params.get(name));
    }

    /** A copy with one more header, or a new value for an existing one. */
    public Request withHeader(String name, String value) {
        Map<String, String> more = new HashMap<>(headers);
        more.put(Objects.requireNonNull(name, "name"), Objects.requireNonNull(value, "value"));
        return new Request(method, path, more, params);
    }

    /** A copy carrying these path parameters. */
    public Request withParams(Map<String, String> found) {
        return new Request(method, path, headers, found);
    }
}
