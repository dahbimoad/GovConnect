import React from "react";
import { UserRole } from "./user.type";

export interface TabInterface {
    title: string;
    url: string;
    icon: React.ElementType;
    children?: TabInterface[];
    roles?: UserRole[];
}
