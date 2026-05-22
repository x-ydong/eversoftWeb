<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" />
      <crudOperation
        :permission="permission"
        :special-btn="false"
        @open="openPressForm"
      >
        <el-popover
          placement="bottom"
          slot="right"
          width="140"
          trigger="click"
          style="margin-right: 9px"
        >
          <ul>
            <li
              v-for="(item, index) in sheetList"
              :key="index"
              class="curd_type_list_item flex_column"
              @click="addSheet(item)"
            >
              {{ item.label }}
            </li>
          </ul>
          <el-button
            slot="reference"
            size="mini"
            type="primary"
            icon="el-icon-plus"
            >新增</el-button
          >
        </el-popover>
      </crudOperation>
    </div>
    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tableColumn" />
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      row-key="id"
      :data="crud.data"
      style="width: 100%"
    >
      <el-table-column type="selection" />
      <el-table-column type="index" label="序号" />
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :sortable="
            item.field === 'writeTime' || item.field === 'deliveryTime'
              ? true
              : false
          "
          :width="item.width"
          :show-overflow-tooltip="true"
          align="center"
        >
          <template slot-scope="scope">
            <span
              v-if="item.field === 'deliveryTime'"
              :style="{
                color:
                  scope.row.deliveryWarn < 0
                    ? '#eb1414'
                    : scope.row.deliveryWarn == 0
                    ? '#F3A42C'
                    : '#12e10b',
              }"
            >
              {{ scope.row.deliveryTime }}
            </span>
            <span
              v-else-if="item.field === 'lockedDesc'"
              :style="{ color: scope.row.locked ? 'red' : '#13ce66' }"
              style="fontsize: 16px"
            >
              <i
                :class="scope.row.locked ? 'el-icon-lock' : 'el-icon-unlock'"
              />
            </span>
            <span
              v-else-if="item.field === 'code'"
              :style="{ color: scope.row.locked ? '#eb1414' : '#666' }"
            >
              {{ scope.row.code }}
            </span>
            <span
              v-else-if="item.field === 'limit'"
              :style="{
                color: scope.row.limitWarn < 0 ? '#eb1414' : '#12e10b',
              }"
            >
              {{ scope.row.limit }}
            </span>
            <!-- :disabled="!handleDisabled($store, permission.del)" -->
            <el-switch
              v-if="item.field === 'bomEnabledDesc'"
              v-model="scope.row.bomEnabled"
              active-color="#409EFF"
              inactive-color="#F56C6C"
              @change="changeEnabled(scope.row)"
            />

            <span v-else>{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与删除   -->
      <el-table-column
        v-permission="['admin', 'bom:edit', 'bom:del']"
        label="操作"
        width="100px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <div class="flex btn_option">
            <el-button
              v-if="scope.row.businessType !== 'PRESS'"
              size="mini"
              type="primary"
              icon="el-icon-edit"
              @click="edit(scope.row)"
            >
              编辑
            </el-button>

            <el-button
              v-else
              size="mini"
              type="primary"
              icon="el-icon-edit"
              @click="openPressSheet(scope.row.id)"
            >
              编辑
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <!--表单渲染-->
    <!-- <eForm ref="eForm" :is-bom="true" />
    <bForm ref="bForm" :is-bom="true" /> -->
  </div>
</template>

<script>
import EnumInterface from "@/api/enum";
import columnEditor from "@/components/ColumnEditor";
import crudBom from "@/api/production/bom";
import eHeader from "./module/header";
import eForm from "../work/module/form";
import bForm from "./module/form";
import CRUD, { presenter, crud } from "@crud/crud";
import crudOperation from "@crud/CRUD.operation";
import pagination from "@crud/Pagination";
import udOperation from "@crud/UD.operation";
import { parseTime } from "@/utils";

export default {
  name: "Boom",
  components: {
    columnEditor,
    eHeader,
    eForm,
    bForm,
    crudOperation,
    pagination,
    udOperation,
  },
  cruds() {
    return CRUD({
      title: "BOM",
      url: "mes/bom",
      sort: ["id,desc"],
      crudMethod: { ...crudBom },
    });
  },
  mixins: [presenter(), crud()],
  data() {
    return {
      // 工单类型
      sheetList: [],
      datalist: [],
      tableColumn: [],
      permission: {
        add: ["admin", "bom:add"],
        edit: ["admin", "bom:edit"],
        del: ["admin", "bom:del"],
      },
    };
  },
  created() {
    this.getTableColumn();
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: false,
    };
  },
  mounted() {
    this.showSheetType();
  },

  methods: {
    jumpRoute(routerName, query = {}, params = null) {
      if (
        this.$store.state.tagsView.visitedViews.find(
          (item) => item.name == routerName
        )
      ) {
        this.$message.warning("单据已经打开!");
      } else {
        this.$router.push({
          name: routerName,
          query,
          params,
        });
      }
    },
    addSheet(item) {
      if (item.value === "PRESS") {
        this.jumpRoute(
          "BomWorkOrderDetails",
          { id: null },
          {
            isBom: true,
          }
        );
      } else {
        this.jumpRoute(
          "WorkOrderDetails",
          {
            id: null,
            businessType: item.value,
          },
          {
            isBom: true,
          }
        );
      }
    },
    initArray(data) {
      const e = data;
      const list = [];
      for (const key in e) {
        const obj = {};
        obj.value = key;
        obj.label = e[key] + "工单";
        list.push(obj);
      }
      return list;
    },
    showSheetType() {
      EnumInterface.queryBusinessType().then((res) => {
        if (res.success) {
          this.sheetList = this.initArray(res.data);
        }
      });
    },
    async changeEnabled(row) {
      let res = null;
      if (!row.bomEnabled) {
        res = await crudBom
          .bomDisEnabled(row.id)
          .catch((err) => console.log(err));
      } else {
        res = await crudBom.bomEnabled(row.id).catch((err) => console.log(err));
      }
      if (res.success) {
        this.$message.success("修改成功");
      }
    },
    openPressSheet(id) {
      this.jumpRoute(
        "BomWorkOrderDetails",
        { id },
        {
          isBom: true,
        }
      );
    },
    edit(row) {
      this.jumpRoute(
        "WorkOrderDetails",
        {
          id: row.id,
          businessType: row.businessType,
        },
        {
          isBom: true,
        }
      );
    },
    openPressForm() {
      this.$refs.bForm.openDialog();
    },

    [CRUD.HOOK.beforeRefresh]() {
      // 如果一开始没有时间 手动设置
      if (!this.crud.query.gmtCreate) {
        this.$set(this.crud.query, "gmtCreate", []);
        this.crud.query.gmtCreate = [
          parseTime(new Date().setHours(0, 0, 0, 0)),
          parseTime(new Date().setHours(0, 0, 0, 0) + 86400000 - 1),
        ];
      }
      this.crud.query.begin = this.crud.query.gmtCreate[0];
      this.crud.query.end = this.crud.query.gmtCreate[1];
    },
    getTableColumn() {
      crudBom.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>

<style lang="scss" scoped>
.btn_option {
  justify-content: space-between;
}
</style>
