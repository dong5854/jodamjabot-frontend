import "./../globals.css";

export const metadata = {
    title: "React Chat App",
    description: "Chatbot UI built with Next.js",
};

export default function ChatLayout({ children }) {
    return (
        <div className="h-[calc(100vh-48px)] flex flex-col">
            <div className="flex-grow overflow-y-auto">
                {children}
            </div>
        </div>
    );
}