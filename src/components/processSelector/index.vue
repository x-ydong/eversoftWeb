<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :visible="processVisable"
    :before-close="cloesMotal"
    title="选择工艺"
    width="500px"
  >
    <div>
      <el-input
        v-model="blurry"
        placeholder="请输入搜索内容"
        clearable
        style="margin-bottom: 10px; width: 200px"
        @change="treeNodeClick(processTypeData[0])"
      />
      <el-select
        v-if="type && type == '工单'"
        v-model="selectedP"
        style="width: 100%; margin: 10px 0"
        filterable
        placeholder="请选择"
        multiple
        @remove-tag="removeChange"
        @change="selectedChange"
      >
        <el-option
          v-for="item in processList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
    </div>
    <div class="up_content">
      <div class="proces_type_tree item">
        <el-tree
          :props="props"
          :data="processTypeData"
          :indent="26"
          @node-click="treeNodeClick"
        />
      </div>
      <div class="proces item">
        <div v-if="processList.length === 0" class="note">暂无数据</div>
        <div
          v-for="(item, index) in processList"
          :key="index"
          class="process_item"
          @click.stop="selectProcess(item)"
        >
          {{ item.name }}
          <i class="el-icon-plus" @click.stop="selectProcess(item)" />
        </div>
      </div>
    </div>
    <div class="proces_list">
      <div class="list_note">
        已选择的工艺列表
        <el-button size="mini" icon="el-icon-delete" @click="clearList"
          >清空</el-button
        >
      </div>
      <div class="list_table">
        <SlickList
          v-model="selectedProcessList"
          :lock-to-container-edges="true"
          axis="y"
          lock-axis="y"
          class="list"
          helper-class="stylizedHelper"
          :should-cancel-start="shouldCancelDrag"
          @input="getNewArray"
          @sort-start="sortStart"
        >
          <SlickItem
            v-for="(ele, idx) in selectedProcessList"
            :key="idx"
            class="list-item"
            :index="idx"
          >
            <span>{{ idx + 1 }}.{{ ele.processName }} </span>
            <el-button type="text" plain @click.stop="dropProcess(ele)"
              >移除</el-button
            >
          </SlickItem>
        </SlickList>
      </div>
    </div>
    <div slot="footer" class="dialog-footer mt-10">
      <el-button type="text" @click="cloesMotal"> 取消 </el-button>
      <el-button type="primary" @click="submitProcess"> 确认 </el-button>
    </div>
  </el-dialog>
</template>

<script>
import {
  queryEnabledProcesType,
  queryPartProcessType,
  queryProcessTypeByGroup,
} from "@/api/base/processType";
import { initData } from "@/api/data";
import { SlickList, SlickItem } from "vue-slicksort";

export default {
  name: "QueryProcessTypeTree",
  components: {
    SlickItem,
    SlickList,
  },
  props: {
    // eslint-disable-next-line vue/require-default-prop
    machProcessList: Array,
    type: String,
  },
  data() {
    return {
      // 选择的工艺列表数据
      selectedProcessList: [],
      // 查询的工艺列表数据
      processList: [],
      // 工艺弹窗开关
      processVisable: false,
      processTypeData: [],
      props: {
        children: "children",
        label: "name",
      },
      selectedP: "",
      blurry: "",
      workGroupEnum: "",
    };
  },
  watch: {
    selectedProcessList(newval) {
      if (newval instanceof Array) {
        let idx = "";
        for (let j = 0; j < newval.length; j++) {
          if (!newval[j]) {
            idx = j;
          }
        }
        if (idx !== "") {
          newval.splice(idx, 1);
        }
      }
      this.selectedP = newval.map((item) => {
        return item.processId;
      });
    },
  },
  methods: {
    getNewArray(newList) {
      newList.forEach((ele, index) => {
        if (ele) {
          ele.sort = index + 1;
        }
      });
    },
    sortStart(e) {},
    shouldCancelDrag(e) {
      const el = e.target;
      const tag = el.tagName.toLowerCase();
      return ["button", "input", "select", "textarea", "a"].includes(tag) ||
        !!el.closest("button, a, input, select, textarea");
    },
    //   提交通知父组件值改变
    submitProcess() {
      // function fn(vm, selectedProcessList) {
      //   if (vm.finishProcessSelect) {
      //     vm.finishProcessSelect(selectedProcessList);
      //   } else {
      //     fn(vm.$parent, selectedProcessList);
      //   }
      // }
      // fn(this.$parent, this.selectedProcessList);
      this.$emit("finishProcessSelect", this.selectedProcessList);
      this.processVisable = false;
    },

    // 清空已选择的工艺
    clearList() {
      this.selectedProcessList = [];
    },

    // 点击“移除"
    dropProcess(row) {
      this.selectedProcessList = this.selectedProcessList.filter(
        (item) => item.processId !== row.processId
      );
    },
    removeChange(tag) {
      this.selectedProcessList = this.selectedProcessList.filter(
        (item) => item.processId !== tag
      );
    },
    selectedChange(row) {
      this.selectedProcessList = [];
      let data;
      this.selectedP.forEach((it) => {
        data = this.processList.filter((item) => {
          return item.id == it;
        })[0];
        // console.log(data,'data')
        const obj = {
          processId: data.id,
          processTypeId: data.processTypeId,
          processName: data.name,
          afterTimeFx: "",
          effFx: "",
          remainFx: "",
          setupTimeFx: "",
          wagesFx: "",
          workGroup: data.groupType,
          sort: this.selectedProcessList.length,
          out: data.outSource,
          readyMin: data.readyMin,
          workMin: data.workMin,
          isDefault: data.isDefault,
          defaultMachineId: data.defaultMachineId || null,
        };
        this.selectedProcessList.push(obj);
      });

      console.log("selectedChange", this.selectedProcessList);
    },
    // 点击“+”号---校验重复
    selectProcess(item) {
      console.log(item, "#$");
      const obj = {
        processId: item.id,
        processTypeId: item.processTypeId,
        processName: item.name,
        afterTimeFx: "",
        effFx: "",
        remainFx: "",
        setupTimeFx: "",
        wagesFx: "",
        workGroup: item.groupType,
        sort: this.selectedProcessList.length,
        out: item.outSource,
        readyMin: item.readyMin,
        qc: item.qc,
        workMin: item.workMin,
        isDefault: item.isDefault,
        defaultMachineId: item.defaultMachineId || null,
      };
      // 校验已选择列表的数据
      const rst = this.selectedProcessList.some((ele) => {
        if (ele) {
          return ele.processId === item.id;
        }
      });
      rst
        ? this.$message.warning("请不要重复选择！")
        : this.selectedProcessList.push(obj);
      console.log("点击“+”号---校验重复", this.selectedProcessList);
    },

    // 点击工艺树节点查询工艺
    treeNodeClick(data) {
      const query = {
        processTypeId: data.id,
        enabled: true,
        current: 1,
        blurry: this.blurry,
        size: 999,
      };
      const queryUrl = "/base/process";
      initData(queryUrl, query).then((res) => {
        if (res.success && res.data.content && res.data.content.length) {
          this.processList = res.data.content;
        }
      });
    },

    // 无懒加载工艺类型树
    getProcessTypeTree() {
      queryEnabledProcesType().then((res) => {
        if (res.success) {
          this.processTypeData = res.data.content;
        }
      });
    },

    // 根据工作组类型获取工艺类型
    async getTypeByGroup(params) {
      if (params === "ALL") {
        this.processTypeData = [];
        const res = await Promise.all([
          queryProcessTypeByGroup("PREPRESS"),
          queryProcessTypeByGroup("CUTTING"),
          queryProcessTypeByGroup("PRINT"),
          queryProcessTypeByGroup("POSTPRINT"),
          queryProcessTypeByGroup("FORMING"),
        ]);
        try {
          res.forEach((item) => {
            this.processTypeData.push(...item.data.content);
          });
          for (let key of this.processTypeData) {
            // 解决下拉内容显示id
            this.treeNodeClick(key);
          }
        } catch (err) {
          console.log(err);
        }
      } else {
        queryProcessTypeByGroup(params).then((res) => {
          if (res.success) {
            this.processTypeData = res.data.content;
            for (let key of this.processTypeData) {
              // 解决下拉内容显示id
              this.treeNodeClick(key);
            }
          }
        });
      }
    },

    // 获取所有部件工艺类型
    getPartType() {
      queryPartProcessType().then((res) => {
        if (res.success) {
          this.processTypeData = res.data.content;
        }
      });
    },

    cloesMotal() {
      this.processVisable = false;
    },

    // 打开工艺选择弹窗
    openProcessDialog() {
      this.processList = [];
      this.machProcessList.length > 0
        ? (this.selectedProcessList = [...this.machProcessList])
        : (this.selectedProcessList = []);
      this.processVisable = true;
    },
  },
};
</script>

<style lang="scss" scoped>
.up_content {
  width: 100%;
  height: 300px;

  &::after {
    content: "";
    display: block;
    height: 0;
    clear: both;
    visibility: hidden;
  }

  .proces_type_tree {
    float: left;
    overflow-y: auto;
    width: 60%;
    border: 1px solid #bbd4eb;
    border-right: none;
  }

  .proces {
    overflow-y: auto;
    float: right;
    border: 1px solid #bbd4eb;
    width: 40%;

    .note {
      padding: 15px;
      text-align: center;
      color: #888;
    }

    .process_item {
      position: relative;
      transition: all 0.3s;
      color: #46a6ff;
      font-size: 12px;
      height: 30px;
      line-height: 30px;
      text-align: center;
      cursor: pointer;

      i {
        position: absolute;
        right: 9px;
        top: 9px;
        color: rgb(55, 142, 241);
      }

      &:hover {
        background: #55bae130 !important;
        color: #3f6589;
      }

      &:nth-child(odd) {
        background-color: #c6d8f162;
        color: #3f6589;
      }
    }
  }

  .item {
    height: 100%;
  }
}

.proces_list {
  height: 200px;

  .list_note {
    color: #888;
    font-size: 12px;
    padding: 10px 0;
  }

  .list_table {
    .list {
      max-height: 200px;
      margin: 0 auto;
      padding: 0;
      overflow: auto;
      background-color: #f3f3f3;
      border: 1px solid #efefef;
      border-radius: 3;

      &:last-child {
        border-bottom: none;
      }

      .list-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        padding: 8px 20px;
        background-color: #fff;
        border-bottom: 1px solid #efefef;
        box-sizing: border-box;
        user-select: none;
        color: #333;
        font-weight: 400;

        &:hover {
          background-color: #58a3f608;
        }
      }
    }
  }
}

.stylizedHelper {
  padding: 20px;
  background-color: #fff;
  border-bottom: 1px solid #efefef;
  box-sizing: border-box;
  user-select: none;
  color: #333;
  display: flex;
  justify-content: space-between;
  z-index: 999999999;
}
</style>
