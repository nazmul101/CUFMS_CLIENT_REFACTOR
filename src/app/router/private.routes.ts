import { Routes } from '@angular/router';
import { AuthGuard } from '../guard';
import { Path } from '../@core/structs/path.enum';


export const PRIVATE_ROUTES: Routes = [
    {
      path: Path.HouseKeeping,
      loadChildren: () => import('../modules/house-keeping/house-keeping.module').then(m => m.HouseKeepingModule)
    }

 ]


export const PRIVATE_ROUTING_COMPONENTS = [];
