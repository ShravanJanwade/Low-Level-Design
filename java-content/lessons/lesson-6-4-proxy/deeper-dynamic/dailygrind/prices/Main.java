package dailygrind.prices;

import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Proxy;
import java.util.Map;

/** Builds a proxy at run time: every call goes through one InvocationHandler, which logs it and forwards it. */
public class Main {
    public static void main(String[] args) {
        PriceService supplier = new SupplierPriceService(Map.of("latte", 450L, "mocha", 480L));
        InvocationHandler logCalls = (proxy, method, methodArgs) -> {
            System.out.println("calling " + method.getName() + "(" + methodArgs[0] + ")");
            return method.invoke(supplier, methodArgs);
        };
        PriceService prices = (PriceService) Proxy.newProxyInstance(
                PriceService.class.getClassLoader(), new Class<?>[] {PriceService.class}, logCalls);

        System.out.println(prices.priceCents("latte"));
        System.out.println(prices.priceCents("mocha"));
    }
}
