public class Main {
    static class Rectangle {
        protected int width;
        protected int height;

        Rectangle(int width, int height) {
            this.width = width;
            this.height = height;
        }

        void setWidth(int width) {
            this.width = width;
        }

        int width() {
            return width;
        }

        int area() {
            return width * height;
        }
    }

    static class Square extends Rectangle {
        Square(int side) {
            super(side, side);
        }

        @Override
        void setWidth(int width) {
            this.width = width;
            this.height = width; // a square keeps its sides equal
        }
    }

    /** Written for rectangles: doubling the width should double the area. */
    static void doubleWidth(Rectangle shape) {
        shape.setWidth(shape.width() * 2);
        System.out.println(shape.area());
    }

    public static void main(String[] args) {
        doubleWidth(new Rectangle(2, 3));
        doubleWidth(new Square(3));
    }
}
