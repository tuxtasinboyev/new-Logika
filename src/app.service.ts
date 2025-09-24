import { Injectable } from '@nestjs/common';
import { WeekDay } from '@prisma/client';
import { PrismaService } from './config/prisma/prisma.service';

@Injectable() // <- classning tepasida
export class AppService {
  constructor(private prisma: PrismaService) { }

  async createGroup(data: {
    name: string;
    startDate: Date;
    daysOfWeek: WeekDay[]; // masalan ["MON","WED","FRI"]
    durationMonth: number;
  }) {
    // 1. Guruh yaratamiz
    const group = await this.prisma.group.create({
      data: {
        name: data.name,
        startDate: data.startDate,
        daysOfWeek: data.daysOfWeek,
        durationMonth: data.durationMonth,
      },
    });

    // 2. Tugash sanasi
    const start = new Date(data.startDate);
    const end = new Date(start);
    end.setMonth(end.getMonth() + data.durationMonth);

    // 3. Haftaning kunlari bo‘yicha Lesson generatsiya qilish
    const lessonsToCreate: { date: Date; groupId: number }[] = [];
    let current = new Date(start);

    while (current <= end) {
      // getDay() 0–6 qaytaradi → bizga enum kerak
      const jsDay = current.getDay(); // 0-yakshanba 1-dushanba ...
      const enumDay = this.jsDayToEnum(jsDay); // quyida yozamiz
      if (data.daysOfWeek.includes(enumDay)) {
        lessonsToCreate.push({
          date: new Date(current),
          groupId: group.id,
        });
      }
      current.setDate(current.getDate() + 1);
    }

    if (lessonsToCreate.length > 0) {
      await this.prisma.lesson.createMany({
        data: lessonsToCreate,
      });
    }

    return group;
  }

  private jsDayToEnum(day: number): WeekDay {
    // JS day to Prisma Enum mapping
    switch (day) {
      case 0:
        return 'SUN';
      case 1:
        return 'MON';
      case 2:
        return 'TUE';
      case 3:
        return 'WED';
      case 4:
        return 'THU';
      case 5:
        return 'FRI';
      case 6:
        return 'SAT';
      default:
        return 'MON'; // fallback
    }
  }

  async getGroups() {
    // Guruh va Lessonlarni olamiz
    const groups = await this.prisma.group.findMany({
      include: { Lesson: true },
    });

    // Har bir guruh uchun Lessonlarni oylar bo‘yicha bo‘lish
    return groups.map(group => {
      // Lessonlarni oylarga bo‘lish
      const lessonsByMonth: Record<string, { date: Date }[]> = {};

      group.Lesson.forEach(lesson => {
        const d = new Date(lesson.date);
        // yil-oy formatida key yaratamiz (2025-09)
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (!lessonsByMonth[key]) {
          lessonsByMonth[key] = [];
        }
        lessonsByMonth[key].push({ date: d });
      });

      // Month bo‘yicha ro‘yxat
      const months = Object.entries(lessonsByMonth).map(([month, lessons]) => ({
        month,
        lessons: lessons.map(l => ({
          date: l.date,
          weekDay: this.jsDayToEnum(l.date.getDay()), // haftaning kuni
        })),
      }));

      return {
        id: group.id,
        name: group.name,
        startDate: group.startDate,
        daysOfWeek: group.daysOfWeek,
        durationMonth: group.durationMonth,
        months, // oylar bo‘yicha darslar
      };
    });
  }

}
