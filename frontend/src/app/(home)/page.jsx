"use client";
import { useState, useEffect, useContext } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ShoppingCart,
  LogIn,
  UserPlus,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchProducts } from "@/utils/products";
import { CartContext } from "@/context/cart-context";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import LoginForm from "@/app/components/LoginForm";
import LogoutForm from "@/app/components/LogoutForm";
import RegisterForm from "@/app/components/RegisterForm";
import { useAuth } from "@/context/auth-context";
import Cart from "@/app/components/Cart";
import ProductDisplayCard from "@/app/components/ProductDisplayCard";
export default function Home() {
  const [products, setProducts] = useState([]);
  const [view, setView] = useState(null);
  const { cart, addToCart, getCartCount } = useContext(CartContext);
  const router = useRouter();
  const {user, isAuthenticated} = useAuth()

  useEffect(() => {
    async function loadProducts() {
      try {
        const { products } = await fetchProducts(1);
        setProducts(products);
      } catch (err) {
        console.error("Product load error:", err);
      }
    }
    loadProducts();
  }, []);

  const handleAddToCart = (product) => {
    if(!isAuthenticated){
      setView("login");
    }else{
      addToCart(product);
    }
    
  };

  const isAdmin = isAuthenticated && user?.role === "admin";
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <ShoppingCart className="h-8 w-8 text-blue-500" />
              <h1 className="text-2xl font-bold text-gray-900 ml-2">ecom</h1>
                </div>
                  <div className="flex items-center space-x-4">
      {isAuthenticated && !isAdmin && (
        <>
        <div className="relative">
        <Cart/>
      </div>
         <Button asChild variant="outline">
            <Link href="/orders">
              
              Your Orders
            </Link>
        </Button>
        </>
      

      )}
      {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Button asChild variant="outline">
                    <Link href="/dashboard">
                      <LayoutDashboard className="h-5 w-5 mr-2" />
                      Dashboard
                    </Link>
                  </Button>
                )}
                <Button variant="outline" onClick={() => setView("logout")}>
                  <LogOut className="h-5 w-5 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
              <Button variant="outline" onClick={() => setView("login")}>
                  <LogIn className="h-5 w-5 mr-2" />
                  Login
                </Button>
                <Button variant="outline" onClick={() => setView("register")}>
                  <UserPlus className="h-5 w-5 mr-2" />
                  Register
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <Dialog open={view === "login"} onOpenChange={() => setView(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Login</DialogTitle>
          </DialogHeader>
          <LoginForm
            onSuccess={() => setView(null)}
            onCancel={() => setView(null)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={view === "logout"} onOpenChange={() => setView(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Logout</DialogTitle>
          </DialogHeader>
          <LogoutForm
            onSuccess={() => setView(null)}
            onCancel={() => setView(null)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={view === "register"} onOpenChange={() => setView(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Register</DialogTitle>
          </DialogHeader>
          <RegisterForm
            onSuccess={() => setView("login")}
            onCancel={() => setView(null)}
          />
        </DialogContent>
      </Dialog>

      <section className="bg-blue-500 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4">
            Welcome to Our E-commerce Store
          </h2>
          <p className="text-lg mb-6">
            Discover the best products at unbeatable prices!
          </p>
          <Button asChild size="lg">
            <Link href="#products">Shop Now</Link>
          </Button>
        </div>
      </section>

      <section id="products" className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Featured Products
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductDisplayCard   layout="vertical" key={product.id} product={product}>
                {/*content for cart footer given as children*/}
                 {!isAdmin && (
                  product.stock_quantity > 0 ? (
                    <Button
                      className="w-full bg-blue-500 hover:bg-blue-600"
                      onClick={() => handleAddToCart(product)}
                    >
                      Add to Cart
                    </Button>
                  ) : (
                    <Button
                      className="w-full bg-gray-400 cursor-not-allowed"
                      disabled
                    >
                      Out of Stock
                    </Button>
                  )
                )}
              </ProductDisplayCard>
            ))}
          </div>
        </div>
      </section>

      
    </div>
  );
}
