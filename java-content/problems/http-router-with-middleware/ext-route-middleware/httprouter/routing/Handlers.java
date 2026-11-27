package httprouter.routing;

import httprouter.middleware.Middleware;
import java.util.Objects;

/** Wraps one route's handler in its own middleware, which runs after routing and sees the path parameters. */
public final class Handlers {
    private Handlers() {}

    /** The handler behind these middleware, the first one outermost; only this route pays for them. */
    public static Handler wrap(Handler handler, Middleware... middleware) {
        Handler wrapped = Objects.requireNonNull(handler, "handler");
        for (int i = middleware.length - 1; i >= 0; i--) {
            Middleware step = Objects.requireNonNull(middleware[i], "middleware");
            Handler inner = wrapped;
            wrapped = request -> step.handle(request, inner::handle);
        }
        return wrapped;
    }
}
