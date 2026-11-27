package httprouter.routing;

import httprouter.model.Method;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Predicate;

/**
 * One segment of the route trie: exact children by name, at most one parameter child and one
 * wildcard child, and the handlers of the routes that end here.
 */
final class RouteNode {
    static final String WILDCARD = "*";

    private final Map<String, RouteNode> exact = new HashMap<>();
    private final Map<Method, Handler> handlers = new EnumMap<>(Method.class);
    private RouteNode param;
    private String paramName;
    private RouteNode wildcard;

    /** The child for the next pattern segment, a literal, ":name" or "*", created on first use. */
    RouteNode child(String segment) {
        if (segment.equals(WILDCARD)) {
            if (wildcard == null) {
                wildcard = new RouteNode();
            }
            return wildcard;
        }
        if (segment.startsWith(":")) {
            return paramChild(segment.substring(1));
        }
        return exact.computeIfAbsent(segment, name -> new RouteNode());
    }

    /** Registers the handler for one method of the routes that end here. */
    void setHandler(Method method, Handler handler, String pattern) {
        if (handlers.putIfAbsent(method, handler) != null) {
            throw new IllegalArgumentException(method + " " + pattern + " already has a route");
        }
    }

    /**
     * The most specific node that matches the rest of the path and passes the test: an exact segment
     * first, then a parameter, then a wildcard. Parameters are recorded only on the way back from a
     * match, so a branch that fails deeper down leaves none behind.
     */
    Optional<RouteNode> match(List<String> segments, int index, Predicate<RouteNode> accepts, Map<String, String> params) {
        if (index == segments.size()) {
            return accepts.test(this) ? Optional.of(this) : Optional.empty();
        }
        String segment = segments.get(index);
        RouteNode next = exact.get(segment);
        if (next != null) {
            Optional<RouteNode> found = next.match(segments, index + 1, accepts, params);
            if (found.isPresent()) {
                return found;
            }
        }
        if (param != null) {
            Optional<RouteNode> found = param.match(segments, index + 1, accepts, params);
            if (found.isPresent()) {
                params.put(paramName, segment);
                return found;
            }
        }
        if (wildcard != null && accepts.test(wildcard)) {
            params.put(WILDCARD, String.join("/", segments.subList(index, segments.size())));
            return Optional.of(wildcard);
        }
        return Optional.empty();
    }

    Optional<Handler> handler(Method method) {
        return Optional.ofNullable(handlers.get(method));
    }

    boolean handles(Method method) {
        return handlers.containsKey(method);
    }

    boolean hasHandlers() {
        return !handlers.isEmpty();
    }

    private RouteNode paramChild(String name) {
        if (name.isEmpty()) {
            throw new IllegalArgumentException("A parameter needs a name after the colon");
        }
        if (param == null) {
            param = new RouteNode();
            paramName = name;
        } else if (!paramName.equals(name)) {
            throw new IllegalArgumentException(":" + name + " clashes with :" + paramName + " in the same place");
        }
        return param;
    }
}
