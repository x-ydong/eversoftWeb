<template>
  <div>
    <!--工具栏-->
    <div>
      <el-button size="mini" @click="crud.toEdit(materialObjCopy)">
        复制
      </el-button>
    </div>

    <!--表单渲染-->
    <eForm ref="materialform" :warehouse="warehouse" :location="location" :brands="materialBrands"
      :sys-material-types="sysMaterialTypes" :levels="materialLevels" />
  </div>
</template>

<script>
import EnumInterface from '@/api/enum'
import CRUD, { presenter, header } from '@crud/crud'
import crudMaterial from '@/api/base/material'
import eForm from '../../../base/material/module/form.vue'
import { getWarehouse } from '@/api/base/dict'
import { queryLocationListByWarehouseId } from "@/api/logistics/manage";
export default {
  components: {
    eForm,
  },
  props: {
    materialObj: {
      type: Object
    }
  },
  watch: {
    materialObj: {
      handler(val) {
        let copy = { ...val }
        delete copy.id
        delete copy.code
        this.materialObjCopy = copy
      },
      immediate: true,
    },
  },
  cruds() {
    return CRUD({
      title: '物料',
      url: '/base/material',
      crudMethod: { ...crudMaterial },
      query: {
        enabled: 1
      }
    })
  },
  mixins: [presenter(), header()],
  data() {
    return {
      materialObjCopy: '',
      // 物料等级
      materialLevels: [],
      // 物料基础类别
      sysMaterialTypes: [],
      // 物料品牌
      materialBrands: [],
      // 默认仓库
      warehouse: [],
      // 默认库位
      location: [],
    }
  },
  created() {
    this.crud.optShow = {
      add: true,
    }
  },
  methods: {

    // 默认仓库
    async warehouseVisible() {
      const {
        data: { content },
      } = await getWarehouse();
      this.warehouse = content;
    },


    // 默认库位
    async locationChange(id) {
      if (id) {
        let {
          data: { content },
        } = await queryLocationListByWarehouseId({ id });
        this.location = content;
      } else {
        this.location = [];
      }
    },


    //   启用编辑，新增时记得调用钩子，加载下拉框数据
    [CRUD.HOOK.afterToCU](crud, form) {
      this.getMaterialLvs()
      this.getMaterialBrands()
      this.getMaterialSysType()
      this.warehouseVisible()
      this.locationChange(form.warehouseId);
      this.$refs.materialform.loadTypes()
    },

    // 获取物料等级
    getMaterialLvs() {
      crudMaterial.materialLevel().then(res => {
        if (res.success) {
          this.materialLevels = res.data.content
        }
      })
    },

    // 获取物料品牌
    getMaterialBrands() {
      crudMaterial.materialBrand().then(res => {
        if (res.success) {
          this.materialBrands = res.data.content
        }
      })
    },

    // 获取物料基础类别
    getMaterialSysType() {
      EnumInterface.queryMaterialType().then(res => {
        if (res.success) {
          const e = res.data
          const list = []
          // 拆分枚举，拼接成数组
          for (const key in e) {
            const obj = {}
            obj.id = key
            obj.name = e[key]
            list.push(obj)
          }
          this.sysMaterialTypes = list
        }
      })
    },
  }
}
</script>

<style lang="scss" scoped>
</style>
