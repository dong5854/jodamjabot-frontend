"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Utensils, Wand2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function PendingEventCard({ event }) {
    const router = useRouter();

    return (
        <Card className="bg-white border border-brand-green/20 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="px-5 py-3.5 flex flex-col gap-3">
                <div className="space-y-1.5">
                    <h4 className="text-base font-bold text-gray-900">{event.event_name || event.title}</h4>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-gray-600">
                        <span className="flex items-center gap-1 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded">
                            <Calendar className="w-3.5 h-3.5 text-brand-green" />
                            {event.final_date || "미정"}
                        </span>
                        <span className="flex items-center gap-1 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded">
                            <MapPin className="w-3.5 h-3.5 text-brand-green" />
                            {event.final_restaurant || "미정"}
                        </span>
                        <span className="flex items-center gap-1 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded">
                            <Utensils className="w-3.5 h-3.5 text-brand-green" />
                            {event.meal_type === "LUNCH" ? "점심" : "저녁"}
                        </span>
                    </div>
                </div>
                
                <div className="flex justify-end mt-1">
                    <Button
                        onClick={() => router.push(`/events/${event.id}/notices`)}
                        className="bg-gradient-to-r from-brand-green to-brand-yellow hover:opacity-90 text-white border-0 w-full sm:w-auto min-w-[160px] h-auto py-2.5 px-4 shadow-md text-sm font-bold transition-opacity"
                    >
                        <Wand2 className="w-4 h-4 mr-2" />
                        <span>AI 공지 생성하기</span>
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
