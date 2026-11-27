package httprouter.routing;

import httprouter.model.Method;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** One segment of the route trie: a child for each next segment, and the handlers of the path that ends here. */
final class RouteNode {
    private final Map<String, RouteNode> children = new HashMap<>();
    private final Map<Method, Handler> handlers = new EnumMap<>(Method.class);

    /** The child for the next segment, created the first time a route needs it. */
    RouteNode child(String segment) {
        return children.computeIfAbsent(segment, name -> new RouteNode());
    }

    /** Registers the handler for one method of the path that ends here. */
    void setHandler(Method method, Handler handler, String path) {
        if (handlers.putIfAbsent(method, handler) != null) {
            throw new IllegalArgumentException(method + " " + path + " already has a route");
        }
    }

    /** The node at the end of the segments, if every segment has a child. */
    Optional<RouteNode> find(List<String> segments) {
        RouteNode node = this;
        for (String segment : segments) {
            node = node.children.get(segment);
            if (node == null) {
                return Optional.empty();
            }
        }
        return Optional.of(node);
    }

    Optional<Handler> handler(Method method) {
        return Optional.ofNullable(handlers.get(method));
    }

    boolean hasHandlers() {
        return !handlers.isEmpty();
    }
}
