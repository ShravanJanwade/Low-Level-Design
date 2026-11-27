package httprouter;

import httprouter.middleware.Middleware;
import httprouter.model.Method;
import httprouter.model.Request;
import httprouter.model.Response;
import httprouter.routing.Router;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

/** Runs every part: routes with parameters and a wildcard, behind three middleware that run in order. */
public final class Main {
    public static void main(String[] args) {
        List<String> log = new ArrayList<>();
        Router router = routes();
        router.use(logging(log));
        router.use(requestIds());
        router.use(apiKey("secret"));

        send(router, Request.of(Method.GET, "/users/42").withHeader("X-Api-Key", "secret"));
        send(router, Request.of(Method.GET, "/users/new/posts").withHeader("X-Api-Key", "secret"));
        send(router, Request.of(Method.GET, "/files/reports/q3.pdf").withHeader("X-Api-Key", "secret"));
        send(router, Request.of(Method.GET, "/users/42"));
        send(router, Request.of(Method.GET, "/nowhere").withHeader("X-Api-Key", "secret"));
        System.out.println("The logging middleware saw: " + log);
    }

    static Router routes() {
        Router router = new Router();
        router.add(Method.GET, "/users/new", request -> Response.ok("the new-user form"));
        router.add(Method.GET, "/users/:id", request -> Response.ok("user " + request.param("id").orElseThrow()));
        router.add(Method.GET, "/users/:id/posts",
                request -> Response.ok("posts of user " + request.param("id").orElseThrow()));
        router.add(Method.GET, "/files/*", request -> Response.ok("file " + request.param("*").orElseThrow()));
        return router;
    }

    /** Outermost: records every request and its final status, short-circuited or not. */
    static Middleware logging(List<String> log) {
        return (request, next) -> {
            Response response = next.proceed(request);
            log.add(request.path() + " " + response.status());
            return response;
        };
    }

    /** Numbers each request and puts the number on the response. */
    static Middleware requestIds() {
        AtomicInteger counter = new AtomicInteger();
        return (request, next) -> next.proceed(request).withHeader("X-Request-Id", String.valueOf(counter.incrementAndGet()));
    }

    /** Innermost: answers 401 at once, without calling next, when the key is missing or wrong. */
    static Middleware apiKey(String key) {
        return (request, next) -> request.header("X-Api-Key").filter(key::equals).isPresent()
                ? next.proceed(request)
                : Response.of(401, "Unauthorized");
    }

    static void send(Router router, Request request) {
        Response response = router.handle(request);
        System.out.println(request.method() + " " + request.path() + " -> " + response.status() + " " + response.body()
                + " (request " + response.header("X-Request-Id").orElse("?") + ")");
    }
}
