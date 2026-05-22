<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" :sysMaterialTypes="sysMaterialTypes" />
      <crudOperation :permission="permission" />
      <el-button
        :loading="importLoading"
        @click="importStickerCorrugated"
        class="filter-item"
        size="mini"
        type="info"
        icon="el-icon-upload2"
        >导入瓦楞不干胶
      </el-button>
    </div>

    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tableColumn" />
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      :data="crud.data"
      style="width: 100%"
      @selection-change="crud.selectionChangeHandler"
    >
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          align="center"
          :fixed="item.field === 'enabled' ? 'right' : false"
          :show-overflow-tooltip="item.field !== 'enabled'"
        >
          <template slot-scope="scope">
            <el-switch
              v-if="item.field === 'state'"
              v-model="scope.row.state"
              active-color="#409EFF"
              :disabled="!handleDisabled($store, permission.del)"
              inactive-color="#F56C6C"
              @change="changeEnabled(scope.row, scope.row.state)"
            />
            <span v-else>{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>
      <!-- 弥补表格断行的空列 -->
      <el-table-column min-width="10px" />
      <!--   编辑与删除   -->
      <el-table-column
        v-permission="['admin', 'archive:edit', 'archive:del']"
        label="操作"
        width="120px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <udOperation
            :data="scope.row"
            
            :show-del="false"
            :permission="permission"
          />
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />

    <!--表单渲染-->
    <eForm
      ref="materialform"
      :brands="materialBrands"
      :sys-material-types="sysMaterialTypes"
      :levels="materialLevels"
    />
  </div>
</template>

<script>
import EnumInterface from "@/api/enum";
import eHeader from "./header";
import CRUD, { presenter, header } from "@crud/crud";
import columnEditor from "@/components/ColumnEditor";
import crudOperation from "@crud/CRUD.operation";
import udOperation from "@crud/UD.operation";
import crudMaterial from "@/api/base/nuclearvalenceType";
import { importStickerCorrugated } from "@/api/base/nuclearvalence";
import eForm from "./form";
import pagination from "@crud/Pagination";
import { handleDisabled } from "@/utils";
export default {
  name: "Material",
  components: {
    columnEditor,
    eHeader,
    crudOperation,
    udOperation,
    eForm,
    pagination
  },
  cruds() {
    return CRUD({
      title: "核价配置",
      url: "/erp/pricingConfig/query",
      sort: ["id,desc"],
      crudMethod: { ...crudMaterial }
      // query: {
      //   enabled: 1
      // }
    });
  },
  mixins: [presenter(), header()],
  props: {
    typeId: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      importLoading: false,
      // 物料等级
      materialLevels: [],
      // 物料基础类别
      sysMaterialTypes: [],
      // 物料品牌
      materialBrands: [],
      tableColumn: [],
      permission: {
        add: ["admin", "material:add"],
        edit: ["admin", "material:edit"],
        del: ["admin", "material:del"]
      }
    };
  },
  watch: {
    typeId(val) {
      this.query.typeId = val;
      this.crud.toQuery();
    }
  },
  created() {
    this.getTableColumn();
    this.getMaterialSysType();
    this.crud.optShow = {
      add: true,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true
    };
  },
  methods: {
    handleDisabled,
    // 提交前做的操作
    [CRUD.HOOK.afterValidateCU](crud) {
      const sysMaterialType = ["CORRUGATED", "STICKER"];
      const res = !sysMaterialType.includes(crud.form.sysMaterialType);
      if (!crud.form.typeId && res) {
        this.$message({
          message: "类型不能为空",
          type: "warning"
        });
        return false;
      } else if (!crud.form.sysMaterialType && res) {
        this.$message({
          message: "基础类型不能为空",
          type: "warning"
        });
        return false;
      }
      return true;
    },

    //   启用编辑，新增时记得调用钩子，加载下拉框数据
    [CRUD.HOOK.afterToCU](crud, form) {
      this.getMaterialLvs();
      this.getMaterialBrands();
      this.$refs.materialform.loadTypes();
    },
    [CRUD.HOOK.afterRefresh](crud, form) {
      console.log(crud.data, "crud.data");
      console.log(this.crud.data, "cthisrud.data");
    },
    async importStickerCorrugated() {
      try {
        this.importLoading = true;
        const res = await importStickerCorrugated();
        if (res.success) {
          this.importLoading = false;
          this.$message({
            message: "导入成功",
            type: "success"
          });
          this.crud.toQuery();
        } else {
          this.$message.error("导入失败");
          this.importLoading = false;
        }
      } catch (error) {
        this.$message.error("导入失败");
        this.importLoading = false;
      }
    },
    // 获取物料等级
    getMaterialLvs() {
      crudMaterial.materialLevel().then(res => {
        if (res.success) {
          this.materialLevels = res.data.content;
        }
      });
    },

    // 获取物料品牌
    getMaterialBrands() {
      crudMaterial.materialBrand().then(res => {
        if (res.success) {
          this.materialBrands = res.data.content;
        }
      });
    },

    // 获取物料基础类别
    getMaterialSysType() {
      EnumInterface.queryMaterialType().then(res => {
        if (res.success) {
          const e = res.data;
          const list = [];
          // 拆分枚举，拼接成数组
          for (const key in e) {
            const obj = {};
            obj.id = key;
            obj.name = e[key];
            list.push(obj);
          }
          this.sysMaterialTypes = list;
        }
      });
    },
    // 改变状态
    changeEnabled(data, val) {
      console.log(data, val, "#$#$#");
      let flag = "";
      val ? (flag = "启用") : (flag = "停用");
      this.$confirm(`此操作将"${flag}"是否继续？`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          crudMaterial
            .edit(data)
            .then(() => {
              this.crud.notify(flag + "成功", "success");
            })
            .catch(err => {
              data.enabled = !data.enabled;
              console.log(err.data.message);
            });
        })
        .catch(() => {
          data.enabled = !data.enabled;
        });
    },

    // 获取表格列配置数据
    getTableColumn() {
      crudMaterial.tableColumn().then(res => {
        console.log(res, "res.data");
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .el-table__header {
  .cell {
    min-width: 40px;
    word-break: keep-all;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
</style>
